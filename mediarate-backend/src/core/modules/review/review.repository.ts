import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { ReactionKind } from '@/shared/lib/reactions';
import { VISIBLE_MEDIA, VISIBLE_REVIEW } from '@/shared/lib/visibility';
import { Injectable } from '@nestjs/common';
import { reviewSelect, reviewWithMediaSelect } from './const/review.const';
import { GetReviewsQuery } from './dto/request/get-reviews.dto';
import { UpsertReviewDto } from './dto/request/upsert-review.dto';

@Injectable()
export class ReviewRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getListByMedia(
    mediaId: string,
    query: GetReviewsQuery,
    viewerId?: string,
  ) {
    const { page, limit } = query;

    // * rating-only reviews are counted in media stats, the list shows only written ones
    const where: Prisma.ReviewWhereInput = {
      ...VISIBLE_REVIEW,
      mediaId,
      content: { not: null },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        select: reviewSelect(viewerId),
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  public async getListByUser(
    username: string,
    query: GetReviewsQuery,
    viewerId?: string,
  ) {
    const { page, limit } = query;

    // * a profile is a diary, so rating-only reviews are listed too
    const where: Prisma.ReviewWhereInput = {
      ...VISIBLE_REVIEW,
      user: { username },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        select: reviewWithMediaSelect(viewerId),
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  public async getFavorites(userId: string, query: GetReviewsQuery) {
    const { page, limit } = query;
    const where: Prisma.ReviewFavoriteWhereInput = {
      userId,
      review: VISIBLE_REVIEW,
    };

    const [favorites, total] = await this.prisma.$transaction([
      this.prisma.reviewFavorite.findMany({
        where,
        select: { review: { select: reviewWithMediaSelect(userId) } },
        orderBy: [{ createdAt: 'desc' }, { reviewId: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.reviewFavorite.count({ where }),
    ]);

    return { items: favorites.map(({ review }) => review), total };
  }

  public getLatest(limit: number, viewerId?: string) {
    return this.prisma.review.findMany({
      where: { ...VISIBLE_REVIEW, content: { not: null } },
      select: reviewWithMediaSelect(viewerId),
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: limit,
    });
  }

  public findByUserAndMedia(userId: string, mediaId: string) {
    return this.prisma.review.findUnique({
      where: { userId_mediaId: { userId, mediaId }, media: VISIBLE_MEDIA },
      select: { ...reviewSelect(userId), hiddenAt: true },
    });
  }

  // * the author's own review, hidden or not
  public findOwnState(userId: string, mediaId: string) {
    return this.prisma.review.findUnique({
      where: { userId_mediaId: { userId, mediaId } },
      select: { id: true, hiddenAt: true },
    });
  }

  public findVisibleMedia(mediaId: string) {
    return this.prisma.media.findUnique({
      where: { id: mediaId, ...VISIBLE_MEDIA },
      select: { id: true },
    });
  }

  public upsert(userId: string, mediaId: string, dto: UpsertReviewDto) {
    // * null (not undefined) so editing can also remove the text
    const data = {
      rating: dto.rating,
      title: dto.title ?? null,
      content: dto.content ?? null,
    };

    return this.prisma.review.upsert({
      where: { userId_mediaId: { userId, mediaId } },
      create: { ...data, userId, mediaId },
      update: data,
      select: reviewSelect(userId),
    });
  }

  public deleteByUserAndMedia(userId: string, mediaId: string) {
    // * deleteMany doesn't throw when there is nothing to delete.
    // * a hidden review stays, otherwise it could be written again
    return this.prisma.review.deleteMany({
      where: { userId, mediaId, hiddenAt: null },
    });
  }

  public deleteByIdAndMedia(reviewId: string, mediaId: string) {
    // * mediaId too: a review id with a wrong media in the url deletes nothing
    return this.prisma.review.deleteMany({ where: { id: reviewId, mediaId } });
  }

  public findReactionTarget(id: string) {
    return this.prisma.review.findUnique({
      where: { id, ...VISIBLE_REVIEW },
      select: { userId: true, content: true },
    });
  }

  // * skipDuplicates: repeating the request changes nothing
  public addReaction(
    kind: ReactionKind,
    data: { userId: string; reviewId: string; authorId: string },
  ) {
    return kind === 'like'
      ? this.prisma.reviewLike.createMany({ data, skipDuplicates: true })
      : this.prisma.reviewFavorite.createMany({ data, skipDuplicates: true });
  }

  public removeReaction(kind: ReactionKind, userId: string, reviewId: string) {
    const where = { userId, reviewId };

    return kind === 'like'
      ? this.prisma.reviewLike.deleteMany({ where })
      : this.prisma.reviewFavorite.deleteMany({ where });
  }
}
