import type { User } from '@prisma/client';
import { prisma } from '../../common/database/index.js';
import {
  ConflictError,
  UnauthorizedError,
  BadRequestError,
} from '../../common/errors/index.js';
import { HashUtil, TokenUtil, StringUtil } from '../../common/utils/index.js';
import { AuditLogger } from '../../common/logging/index.js';
import { TokenRepository } from './token.repository.js';
import type { IAuthResponse, ITokenPair } from '../../common/interfaces/index.js';
import type { RegisterInput, LoginInput } from '../../api/validators/index.js';
import type { UserRole } from '../../common/types/index.js';

export class AuthService {
  private tokenRepository: TokenRepository;

  constructor() {
    this.tokenRepository = new TokenRepository();
  }

  async register(input: RegisterInput): Promise<IAuthResponse> {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: input.email },
          ...(input.collegeEmail ? [{ collegeEmail: input.collegeEmail }] : []),
        ],
      },
    });

    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await HashUtil.hashPassword(input.password);
    const username = input.username ?? StringUtil.generateUsername(input.email);

    const existingProfile = await prisma.profile.findUnique({
      where: { username },
    });

    if (existingProfile) {
      throw new ConflictError('This username is already taken');
    }

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: input.email,
          collegeEmail: input.collegeEmail,
          passwordHash,
          role: 'student',
          status: 'pending',
          isVerified: false,
          profile: {
            create: {
              displayName: input.displayName ?? input.email.split('@')[0] ?? 'User',
              username,
            },
          },
        },
        include: { profile: true },
      });

      return newUser;
    });

    const tokens = await this.generateAndStoreTokens(user);
    AuditLogger.authEvent('register', user.id);

    return this.buildAuthResponse(user, tokens);
  }

  async login(input: LoginInput, ip?: string): Promise<IAuthResponse> {
    const user = await prisma.user.findFirst({
      where: { email: input.email, deletedAt: null },
    });

    if (!user) {
      AuditLogger.authEvent('login_failed', undefined, ip, { email: input.email });
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.status === 'banned') {
      throw new UnauthorizedError('Your account has been banned. Contact support.');
    }

    if (user.status === 'suspended') {
      throw new UnauthorizedError('Your account has been suspended. Contact support.');
    }

    const isPasswordValid = await HashUtil.comparePassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      AuditLogger.authEvent('login_failed', user.id, ip);
      throw new UnauthorizedError('Invalid email or password');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.generateAndStoreTokens(user);
    AuditLogger.authEvent('login', user.id, ip);

    return this.buildAuthResponse(user, tokens);
  }

  async logout(userId: number): Promise<void> {
    await this.tokenRepository.revokeAllUserTokens(userId);
    AuditLogger.authEvent('logout', userId);
  }

  async refreshTokens(refreshToken: string): Promise<ITokenPair> {
    const allTokens = await prisma.refreshToken.findMany({
      where: {
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    let matchedToken = null;
    for (const storedToken of allTokens) {
      const isMatch = await HashUtil.compareToken(refreshToken, storedToken.token);
      if (isMatch) {
        matchedToken = storedToken;
        break;
      }
    }

    if (!matchedToken) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    await this.tokenRepository.revokeToken(matchedToken.id);

    const user = await prisma.user.findFirst({
      where: { id: matchedToken.userId, deletedAt: null },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    const tokens = await this.generateAndStoreTokens(user);
    AuditLogger.authEvent('token_refresh', user.id);

    return tokens;
  }

  async verifyEmail(token: string): Promise<void> {
    if (!token) {
      throw new BadRequestError('Verification token is required');
    }
    throw new BadRequestError(
      'Email verification is not yet configured. Set up an email provider to enable this feature.',
    );
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await prisma.user.findFirst({
      where: { email, deletedAt: null },
    });

    if (!user) return;

    AuditLogger.authEvent('password_reset', user.id, undefined, {
      note: 'Password reset requested — email sending not yet configured',
    });
  }

  async resetPassword(_token: string, _newPassword: string): Promise<void> {
    throw new BadRequestError(
      'Password reset is not yet configured. Set up an email provider to enable this feature.',
    );
  }

  private async generateAndStoreTokens(user: User): Promise<ITokenPair> {
    const payload = {
      userId: user.id,
      uuid: user.uuid,
      email: user.email,
      role: user.role as UserRole,
    };

    const tokens = TokenUtil.generateTokenPair(payload);

    await this.tokenRepository.create({
      token: tokens.refreshToken,
      userId: user.id,
      expiresAt: TokenUtil.getRefreshTokenExpiry(),
    });

    return tokens;
  }

  private buildAuthResponse(user: User, tokens: ITokenPair): IAuthResponse {
    return {
      user: {
        uuid: user.uuid,
        email: user.email,
        role: user.role as UserRole,
        isVerified: user.isVerified,
      },
      tokens,
    };
  }
}
