import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { Injectable } from '@nestjs/common';
import {
  REVIEW_PUBLIC_SELECT,
  REVIEW_WITH_MEDIA_SELECT,
} from './const/review.const';
import { GetReviewsQuery } from './dto/request/get-reviews.dto';
import { UpsertReviewDto } from './dto/request/upsert-review.dto';

@Injectable()
export class ReviewRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getListByMedia(mediaId: string, query: GetReviewsQuery) {
    const { page, limit } = query;

    // * rating-only reviews are counted in media stats, the list shows only written ones
    const where: Prisma.ReviewWhereInput = { mediaId, content: { not: null } };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        select: REVIEW_PUBLIC_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  public async getListByUser(username: string, query: GetReviewsQuery) {
    const { page, limit } = query;

    // * a profile is a diary, so rating-only reviews are listed too
    const where: Prisma.ReviewWhereInput = { user: { username } };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        select: REVIEW_WITH_MEDIA_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.review.count({ where }),
    ]);

    return { items, total };
  }

  public getLatest(limit: number) {
    return this.prisma.review.findMany({
      where: { content: { not: null } },
      select: REVIEW_WITH_MEDIA_SELECT,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: limit,
    });
  }

  public findByUserAndMedia(userId: string, mediaId: string) {
    return this.prisma.review.findUnique({
      where: { userId_mediaId: { userId, mediaId } },
      select: REVIEW_PUBLIC_SELECT,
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
      select: REVIEW_PUBLIC_SELECT,
    });
  }

  public deleteByUserAndMedia(userId: string, mediaId: string) {
    // * deleteMany doesn't throw when there is nothing to delete
    return this.prisma.review.deleteMany({ where: { userId, mediaId } });
  }

  public deleteByIdAndMedia(reviewId: string, mediaId: string) {
    // * mediaId too: a review id with a wrong media in the url deletes nothing
    return this.prisma.review.deleteMany({ where: { id: reviewId, mediaId } });
  }
}
