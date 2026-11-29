import { isForeignKeyViolation } from '@/shared/utils/prisma-errors';
import { Injectable, NotFoundException } from '@nestjs/common';
import { GetReviewsQuery } from './dto/request/get-reviews.dto';
import { UpsertReviewDto } from './dto/request/upsert-review.dto';
import { ReviewRepository } from './review.repository';

@Injectable()
export class ReviewService {
  public constructor(private readonly reviewRepository: ReviewRepository) {}

  public async getListByMedia(mediaId: string, query: GetReviewsQuery) {
    const { items, total } = await this.reviewRepository.getListByMedia(
      mediaId,
      query,
    );

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  public getLatest(limit: number) {
    return this.reviewRepository.getLatest(limit);
  }

  public async getMine(userId: string, mediaId: string) {
    const review = await this.reviewRepository.findByUserAndMedia(
      userId,
      mediaId,
    );

    return { review };
  }

  public async upsertMine(
    userId: string,
    mediaId: string,
    dto: UpsertReviewDto,
  ) {
    try {
      return await this.reviewRepository.upsert(userId, mediaId, dto);
    } catch (e) {
      // * mediaId points to a media that doesn't exist
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Media not found');
      }
      throw e;
    }
  }

  public async deleteMine(userId: string, mediaId: string) {
    await this.reviewRepository.deleteByUserAndMedia(userId, mediaId);
  }
}
