import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { authConfig } from '../config/index.js';
import type { IAuthPayload, ITokenPair } from '../interfaces/index.js';
import { UnauthorizedError } from '../errors/index.js';

export class TokenUtil {
  static generateAccessToken(payload: IAuthPayload): string {
    return jwt.sign(
      {
        userId: payload.userId,
        uuid: payload.uuid,
        email: payload.email,
        role: payload.role,
      },
      authConfig.jwt.accessSecret,
      { expiresIn: authConfig.jwt.accessExpiry as jwt.SignOptions['expiresIn'] },
    );
  }

  static generateRefreshToken(): string {
    return uuidv4();
  }

  static generateTokenPair(payload: IAuthPayload): ITokenPair {
    return {
      accessToken: TokenUtil.generateAccessToken(payload),
      refreshToken: TokenUtil.generateRefreshToken(),
    };
  }

  static verifyAccessToken(token: string): IAuthPayload {
    try {
      const decoded = jwt.verify(token, authConfig.jwt.accessSecret) as IAuthPayload;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError('Access token has expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Invalid access token');
      }
      throw new UnauthorizedError('Token verification failed');
    }
  }

  static getRefreshTokenExpiry(): Date {
    const expiry = authConfig.jwt.refreshExpiry;
    const ms = TokenUtil.parseExpiryToMs(expiry);
    return new Date(Date.now() + ms);
  }

  static parseExpiryToMs(expiry: string): number {
    const match = /^(\d+)(s|m|h|d)$/.exec(expiry);
    if (!match?.[1] || !match[2]) {
      throw new Error(`Invalid expiry format: ${expiry}`);
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };

    return value * (multipliers[unit] ?? 0);
  }

  static generateVerificationToken(): string {
    return uuidv4();
  }

  static generatePasswordResetToken(): string {
    return uuidv4();
  }
}
