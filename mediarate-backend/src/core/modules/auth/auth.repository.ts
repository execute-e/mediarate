import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Injectable } from '@nestjs/common';
import { REFRESH_TOKEN_REUSE_GRACE_MS } from './const/tokens';

@Injectable()
export class AuthRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async createRefreshToken(
    userId: string,
    token: string,
    expiresAt: Date,
  ) {
    return this.prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  public async revokeRefreshToken(token: string) {
    // * only the first revoke sets revokedAt, otherwise every reuse within
    // * the grace window would move it forward and keep the token alive forever.
    // * updateMany also doesn't throw when a parallel refresh already revoked it
    return this.prisma.refreshToken.updateMany({
      where: { token, revokedAt: null },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  public async deleteRefreshToken(token: string) {
    // * no grace window after logout, unlike revokeRefreshToken.
    // * deleteMany doesn't throw for an unknown token
    return this.prisma.refreshToken.deleteMany({ where: { token } });
  }

  public async findValidRefreshToken(token: string) {
    const now = Date.now();

    return this.prisma.refreshToken.findUnique({
      where: {
        token,
        expiresAt: { gt: new Date(now) },
        OR: [
          { revokedAt: null },
          // * revoked by a rotation that just happened, see REFRESH_TOKEN_REUSE_GRACE_MS
          { revokedAt: { gt: new Date(now - REFRESH_TOKEN_REUSE_GRACE_MS) } },
        ],
      },
    });
  }
}
