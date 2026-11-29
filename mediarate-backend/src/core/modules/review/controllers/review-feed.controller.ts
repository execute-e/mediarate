import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { GetLatestReviewsQuery } from '../dto/request/get-latest-reviews.dto';
import { ReviewWithMediaResponseDto } from '../dto/response/review-response.dto';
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
}
