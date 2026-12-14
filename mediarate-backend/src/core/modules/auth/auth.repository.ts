import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { UserTokenPurpose } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import {
  EMAIL_VERIFICATION_TTL_MS,
  REFRESH_TOKEN_REUSE_GRACE_MS,
} from './const/tokens';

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

  public deleteExpiredRefreshTokens() {
    return this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  // * ends every session of the user, e.g. after the password is changed
  public deleteUserRefreshTokens(userId: string) {
    return this.prisma.refreshToken.deleteMany({ where: { userId } });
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

  public createUserToken(
    userId: string,
    purpose: UserTokenPurpose,
    tokenHash: string,
    expiresAt: Date,
  ) {
    return this.prisma.userToken.create({
      data: { userId, purpose, tokenHash, expiresAt },
    });
  }

  public findLatestUserToken(userId: string, purpose: UserTokenPurpose) {
    return this.prisma.userToken.findFirst({
      where: { userId, purpose },
      orderBy: { createdAt: 'desc' },
    });
  }

  // * gives the user id once: a second use (double click, parallel request) gets null.
  // * the other links of the same purpose stop working too
  public consumeUserToken(tokenHash: string, purpose: UserTokenPurpose) {
    return this.prisma.$transaction(async (tx) => {
      const token = await tx.userToken.findUnique({ where: { tokenHash } });
      if (
        !token ||
        token.purpose !== purpose ||
        token.expiresAt <= new Date()
      ) {
        return null;
      }

      // * deleteMany doesn't throw when a parallel request already took it
      const { count } = await tx.userToken.deleteMany({
        where: { id: token.id },
      });
      if (count === 0) return null;

      await tx.userToken.deleteMany({
        where: { userId: token.userId, purpose },
      });

      return token.userId;
    });
  }

  public deleteUserToken(id: string) {
    return this.prisma.userToken.deleteMany({ where: { id } });
  }

  public deleteExpiredUserTokens() {
    return this.prisma.userToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  // * signups that were never confirmed: older than a link lives and no working link left.
  // * deleting frees the username and the email for someone else
  public deleteAbandonedSignups(where: Prisma.UserWhereInput = {}) {
    const now = new Date();

    return this.prisma.user.deleteMany({
      where: {
        ...where,
        emailVerifiedAt: null,
        createdAt: { lt: new Date(now.getTime() - EMAIL_VERIFICATION_TTL_MS) },
        tokens: {
          none: {
            purpose: UserTokenPurpose.VERIFY_EMAIL,
            expiresAt: { gt: now },
          },
        },
      },
    });
  }
}
