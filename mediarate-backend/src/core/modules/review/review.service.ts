import { isForeignKeyViolation } from '@/shared/utils/prisma-errors';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { GetReviewsQuery } from './dto/request/get-reviews.dto';
import { UpsertReviewDto } from './dto/request/upsert-review.dto';
import { ReviewRepository } from './review.repository';

interface PaginatedReviews<T> {
  items: T[];
  total: number;
}

@Injectable()
export class ReviewService {
  public constructor(
    private readonly reviewRepository: ReviewRepository,
    private readonly userService: UserService,
  ) {}

  // * db stores only the avatar filename, every response needs the full url
  private withAuthorAvatar<T extends { user: { avatarUrl: string | null } }>(
    review: T,
  ): T {
    return { ...review, user: this.userService.withAvatarUrl(review.user) };
  }

  private toPage<T extends { user: { avatarUrl: string | null } }>(
    { items, total }: PaginatedReviews<T>,
    query: GetReviewsQuery,
  ) {
    return {
      items: items.map((review) => this.withAuthorAvatar(review)),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  public async getListByMedia(mediaId: string, query: GetReviewsQuery) {
    const result = await this.reviewRepository.getListByMedia(mediaId, query);
    return this.toPage(result, query);
  }

  public async getListByUser(username: string, query: GetReviewsQuery) {
    const result = await this.reviewRepository.getListByUser(username, query);
    return this.toPage(result, query);
  }

  public async getLatest(limit: number) {
    const reviews = await this.reviewRepository.getLatest(limit);
    return reviews.map((review) => this.withAuthorAvatar(review));
  }

  public async getMine(userId: string, mediaId: string) {
    const review = await this.reviewRepository.findByUserAndMedia(
      userId,
      mediaId,
    );

    return { review: review && this.withAuthorAvatar(review) };
  }

  public async upsertMine(
    userId: string,
    mediaId: string,
    dto: UpsertReviewDto,
  ) {
    try {
      const review = await this.reviewRepository.upsert(userId, mediaId, dto);
      return this.withAuthorAvatar(review);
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

  // * moderation: an admin removes anyone's review
  public async deleteAny(mediaId: string, reviewId: string) {
    const { count } = await this.reviewRepository.deleteByIdAndMedia(
      reviewId,
      mediaId,
    );

    if (count === 0) {
      throw new NotFoundException('Review not found');
    }
  }
}
