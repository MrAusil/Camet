import type { RefreshToken } from '@prisma/client';
import { prisma } from '../../common/database/index.js';
import { HashUtil } from '../../common/utils/index.js';

export class TokenRepository {
  async create(data: {
    token: string;
    userId: number;
    expiresAt: Date;
  }): Promise<RefreshToken> {
    const hashedToken = await HashUtil.hashToken(data.token);
    return prisma.refreshToken.create({
      data: {
        token: hashedToken,
        userId: data.userId,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidTokenByUserId(userId: number): Promise<RefreshToken[]> {
    return prisma.refreshToken.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeToken(id: number): Promise<RefreshToken> {
    return prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserTokens(userId: number): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async deleteExpiredTokens(): Promise<number> {
    const result = await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { revokedAt: { not: null } },
        ],
      },
    });
    return result.count;
  }

  async findById(id: number): Promise<RefreshToken | null> {
    return prisma.refreshToken.findUnique({ where: { id } });
  }
}
