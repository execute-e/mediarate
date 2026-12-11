import { ReactionKind, withReactionFields } from '@/shared/lib/reactions';
import { isForeignKeyViolation } from '@/shared/utils/prisma-errors';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { contentBlockedException } from '@/shared/exceptions/moderation.exceptions';
import { ReportEventsService } from '../moderation/report-events/report-events.service';
import { UserService } from '../user/user.service';
import { GetReviewsQuery } from './dto/request/get-reviews.dto';
import { UpsertReviewDto } from './dto/request/upsert-review.dto';
import { ReviewRepository } from './review.repository';

type ReviewRecord = Parameters<typeof withReactionFields>[0] & {
  user: { avatarUrl: string | null };
};

@Injectable()
export class ReviewService {
  public constructor(
    private readonly reviewRepository: ReviewRepository,
    private readonly userService: UserService,
    private readonly reportEvents: ReportEventsService,
  ) {}

  private toResponse<T extends ReviewRecord>(review: T) {
    return {
      ...withReactionFields(review),
      // * db stores only the avatar filename, every response needs the full url
      user: this.userService.withAvatarUrl<T['user']>(review.user),
    };
  }

  private toPage<T extends ReviewRecord>(
    { items, total }: { items: T[]; total: number },
    query: GetReviewsQuery,
  ) {
    return {
      items: items.map((review) => this.toResponse(review)),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  public async getListByMedia(
    mediaId: string,
    query: GetReviewsQuery,
    viewerId?: string,
  ) {
    const result = await this.reviewRepository.getListByMedia(
      mediaId,
      query,
      viewerId,
    );
    return this.toPage(result, query);
  }

  public async getListByUser(
    username: string,
    query: GetReviewsQuery,
    viewerId?: string,
  ) {
    const result = await this.reviewRepository.getListByUser(
      username,
      query,
      viewerId,
    );
    return this.toPage(result, query);
  }

  public async getFavorites(userId: string, query: GetReviewsQuery) {
    const result = await this.reviewRepository.getFavorites(userId, query);
    return this.toPage(result, query);
  }

  public async getLatest(limit: number, viewerId?: string) {
    const reviews = await this.reviewRepository.getLatest(limit, viewerId);
    return reviews.map((review) => this.toResponse(review));
  }

  public async getMine(userId: string, mediaId: string) {
    const found = await this.reviewRepository.findByUserAndMedia(
      userId,
      mediaId,
    );
    if (!found) return { review: null, isBlocked: false };

    const { hiddenAt, ...review } = found;
    if (hiddenAt) return { review: null, isBlocked: true };

    return { review: this.toResponse(review), isBlocked: false };
  }

  public async addReaction(
    kind: ReactionKind,
    userId: string,
    reviewId: string,
  ) {
    const review = await this.reviewRepository.findReactionTarget(reviewId);
    if (!review) throw new NotFoundException('Review not found');

    if (review.userId === userId) {
      throw new BadRequestException(`You can't ${kind} your own review`);
    }
    if (!review.content) {
      throw new BadRequestException(`You can only ${kind} reviews with text`);
    }

    try {
      await this.reviewRepository.addReaction(kind, {
        userId,
        reviewId,
        authorId: review.userId,
      });
    } catch (e) {
      // * deleted between the check and the insert
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Review not found');
      }
      throw e;
    }
  }

  public async removeReaction(
    kind: ReactionKind,
    userId: string,
    reviewId: string,
  ) {
    await this.reviewRepository.removeReaction(kind, userId, reviewId);
  }

  public async upsertMine(
    userId: string,
    mediaId: string,
    dto: UpsertReviewDto,
  ) {
    if (!(await this.reviewRepository.findVisibleMedia(mediaId))) {
      throw new NotFoundException('Media not found');
    }

    const own = await this.reviewRepository.findOwnState(userId, mediaId);
    if (own?.hiddenAt) {
      throw contentBlockedException(
        "Your review was blocked by moderators, it can't be edited",
      );
    }

    try {
      const review = await this.reviewRepository.upsert(userId, mediaId, dto);
      return this.toResponse(review);
    } catch (e) {
      // * mediaId points to a media that doesn't exist
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Media not found');
      }
      throw e;
    }
  }

  public async deleteMine(userId: string, mediaId: string) {
    const own = await this.reviewRepository.findOwnState(userId, mediaId);
    if (!own) return;

    if (own.hiddenAt) {
      throw contentBlockedException(
        "Your review was blocked by moderators, it can't be deleted",
      );
    }

    await this.reportEvents.whileDeleting(
      { targetType: 'REVIEW', targetId: own.id },
      () => this.reviewRepository.deleteByUserAndMedia(userId, mediaId),
    );
  }

  // * moderation: an admin removes anyone's review
  public async deleteAny(mediaId: string, reviewId: string) {
    const { count } = await this.reportEvents.whileDeleting(
      { targetType: 'REVIEW', targetId: reviewId },
      () => this.reviewRepository.deleteByIdAndMedia(reviewId, mediaId),
    );

    if (count === 0) {
      throw new NotFoundException('Review not found');
    }
  }
}
