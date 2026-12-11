import { SOCIAL_WRITE_THROTTLE } from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import { OptionalAuthGuard } from '@/shared/guards/optional-auth.guard';
import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiNoContentResponse, ApiOkResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { GetLatestReviewsQuery } from '../dto/request/get-latest-reviews.dto';
import { GetReviewsQuery } from '../dto/request/get-reviews.dto';
import {
  ReviewWithMediaListResponseDto,
  ReviewWithMediaResponseDto,
} from '../dto/response/review-response.dto';
import { ReviewService } from '../review.service';

// * site-wide review routes, not tied to one media (unlike ReviewController)
@Controller('reviews')
export class ReviewFeedController {
  public constructor(private readonly reviewService: ReviewService) {}

  @UseGuards(OptionalAuthGuard)
  @Get('latest')
  @ApiOkResponse({ type: [ReviewWithMediaResponseDto] })
  public async getLatest(
    @Req() req: Request,
    @Query() query: GetLatestReviewsQuery,
  ): Promise<ReviewWithMediaResponseDto[]> {
    return this.reviewService.getLatest(query.limit, req.user?.userId);
  }

  // * only your own: there is no way to read someone else's favorites
  @Auth()
  @Get('favorites')
  @ApiOkResponse({ type: ReviewWithMediaListResponseDto })
  public async getFavorites(
    @Req() req: Request,
    @Query() query: GetReviewsQuery,
  ): Promise<ReviewWithMediaListResponseDto> {
    return this.reviewService.getFavorites(req.user.userId, query);
  }

  @UseGuards(OptionalAuthGuard)
  @Get('user/:username')
  @ApiOkResponse({ type: ReviewWithMediaListResponseDto })
  public async getListByUser(
    @Req() req: Request,
    @Param('username') username: string,
    @Query() query: GetReviewsQuery,
  ): Promise<ReviewWithMediaListResponseDto> {
    return this.reviewService.getListByUser(username, query, req.user?.userId);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put(':reviewId/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async addLike(
    @Req() req: Request,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    await this.reviewService.addReaction('like', req.user.userId, reviewId);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Delete(':reviewId/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async removeLike(
    @Req() req: Request,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    await this.reviewService.removeReaction('like', req.user.userId, reviewId);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put(':reviewId/favorite')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async addFavorite(
    @Req() req: Request,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    await this.reviewService.addReaction('favorite', req.user.userId, reviewId);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Delete(':reviewId/favorite')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async removeFavorite(
    @Req() req: Request,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    await this.reviewService.removeReaction(
      'favorite',
      req.user.userId,
      reviewId,
    );
  }
}
