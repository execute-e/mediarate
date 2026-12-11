import { Prisma } from '@/generated/prisma/client';
import { ReportReason, ReportTargetType } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import { ReportTarget } from '../types/moderation.types';

export interface TargetInfo {
  // * who answers for it. null for a title nobody suggested
  ownerId: string | null;
  // * kept in the sanction and shown to the owner
  title: string;
  // * hidden or banned by a moderator
  isBlocked: boolean;
  // * can be seen by others, so it can be reported
  isVisible: boolean;
  isAdmin: boolean;
}

const TABLES: Record<ReportTargetType, Prisma.Sql> = {
  MEDIA: Prisma.raw('"Media"'),
  REVIEW: Prisma.raw('"Review"'),
  LIST: Prisma.raw('"UserList"'),
  USER: Prisma.raw('"User"'),
};

// * the reportable things: media, reviews, lists and users
@Injectable()
export class TargetRepository {
  // * the row is locked until the transaction ends, so reporting and resolving
  // * the same thing happen one after another. "resolve" excludes everyone,
  // * "report" only excludes resolving
  public async lock(
    tx: Prisma.TransactionClient,
    { targetType, targetId }: ReportTarget,
    purpose: 'report' | 'resolve',
  ) {
    const strength = Prisma.raw(
      purpose === 'resolve' ? 'FOR NO KEY UPDATE' : 'FOR SHARE',
    );

    await tx.$queryRaw`SELECT "id" FROM ${TABLES[targetType]} WHERE "id" = ${targetId} ${strength}`;
  }

  public async find(
    tx: Prisma.TransactionClient,
    { targetType, targetId: id }: ReportTarget,
  ): Promise<TargetInfo | null> {
    switch (targetType) {
      case 'MEDIA': {
        const media = await tx.media.findUnique({
          where: { id },
          select: { title: true, suggestedById: true, hiddenAt: true },
        });
        return (
          media && {
            ownerId: media.suggestedById,
            title: media.title,
            isBlocked: Boolean(media.hiddenAt),
            isVisible: !media.hiddenAt,
            isAdmin: false,
          }
        );
      }
      case 'REVIEW': {
        const review = await tx.review.findUnique({
          where: { id },
          select: {
            userId: true,
            hiddenAt: true,
            authorBanned: true,
            media: { select: { title: true, hiddenAt: true } },
          },
        });
        return (
          review && {
            ownerId: review.userId,
            title: `Review of ${review.media.title}`,
            isBlocked: Boolean(review.hiddenAt),
            isVisible:
              !review.hiddenAt &&
              !review.authorBanned &&
              !review.media.hiddenAt,
            isAdmin: false,
          }
        );
      }
      case 'LIST': {
        const list = await tx.userList.findUnique({
          where: { id },
          select: {
            userId: true,
            name: true,
            isPublic: true,
            hiddenAt: true,
            user: { select: { bannedAt: true } },
          },
        });
        return (
          list && {
            ownerId: list.userId,
            title: list.name,
            isBlocked: Boolean(list.hiddenAt),
            isVisible: list.isPublic && !list.hiddenAt && !list.user.bannedAt,
            isAdmin: false,
          }
        );
      }
      case 'USER': {
        const user = await tx.user.findUnique({
          where: { id },
          select: {
            username: true,
            role: true,
            bannedAt: true,
            emailVerifiedAt: true,
          },
        });
        return (
          user && {
            ownerId: id,
            title: user.username,
            isBlocked: Boolean(user.bannedAt),
            isVisible: Boolean(user.emailVerifiedAt) && !user.bannedAt,
            isAdmin: user.role === 'ADMIN',
          }
        );
      }
    }
  }

  // * hides content or bans a user. a null reason undoes it.
  // * database triggers take care of the media ratings
  public async setBlocked(
    tx: Prisma.TransactionClient,
    { targetType, targetId: id }: ReportTarget,
    reason: ReportReason | null,
  ) {
    const blockedAt = reason ? new Date() : null;
    const args = { where: { id }, data: { hiddenAt: blockedAt } };

    switch (targetType) {
      case 'MEDIA':
        await tx.media.updateMany(args);
        break;
      // * raw, because prisma would bump updatedAt: a restored review would
      // * show up as "edited" and a restored list would jump to the top
      case 'REVIEW':
        await tx.$executeRaw`UPDATE "Review" SET "hiddenAt" = ${blockedAt} WHERE "id" = ${id}`;
        break;
      case 'LIST':
        await tx.$executeRaw`UPDATE "UserList" SET "hiddenAt" = ${blockedAt} WHERE "id" = ${id}`;
        break;
      case 'USER':
        await tx.user.updateMany({
          where: { id },
          data: { bannedAt: blockedAt, banReason: reason },
        });
        // * every session ends with the ban
        if (reason) await tx.refreshToken.deleteMany({ where: { userId: id } });
        break;
    }
  }
}
