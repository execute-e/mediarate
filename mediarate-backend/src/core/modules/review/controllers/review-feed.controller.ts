import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { GetLatestReviewsQuery } from '../dto/request/get-latest-reviews.dto';
import { GetReviewsQuery } from '../dto/request/get-reviews.dto';
import {
  ReviewWithMediaListResponseDto,
  ReviewWithMediaResponseDto,
} from '../dto/response/review-response.dto';
import { ReviewService } from '../review.service';

// * site-wide review feeds, not tied to one media (unlike ReviewController)
@Controller('reviews')
export class ReviewFeedController {
  public constructor(private readonly reviewService: ReviewService) {}

  @Get('latest')
  @ApiOkResponse({ type: [ReviewWithMediaResponseDto] })
  public async getLatest(
    @Query() query: GetLatestReviewsQuery,
  ): Promise<ReviewWithMediaResponseDto[]> {
    return this.reviewService.getLatest(query.limit);
  }

  @Get('user/:username')
  @ApiOkResponse({ type: ReviewWithMediaListResponseDto })
  public async getListByUser(
    @Param('username') username: string,
    @Query() query: GetReviewsQuery,
  ): Promise<ReviewWithMediaListResponseDto> {
    return this.reviewService.getListByUser(username, query);
  }
}
