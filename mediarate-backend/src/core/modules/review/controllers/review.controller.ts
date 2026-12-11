import { UserRole } from '@/generated/prisma/enums';
import { Auth } from '@/shared/decorators/auth.decorator';
import { OptionalAuthGuard } from '@/shared/guards/optional-auth.guard';
import { REVIEW_WRITE_THROTTLE } from '@/shared/const/throttle.const';
import {
  Body,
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
import { GetReviewsQuery } from '../dto/request/get-reviews.dto';
import { UpsertReviewDto } from '../dto/request/upsert-review.dto';
import {
  MyReviewResponseDto,
  ReviewListResponseDto,
  ReviewResponseDto,
} from '../dto/response/review-response.dto';
import { ReviewService } from '../review.service';

@Controller('media/:mediaId/reviews')
export class ReviewController {
  public constructor(private readonly reviewService: ReviewService) {}

  @UseGuards(OptionalAuthGuard)
  @Get()
  @ApiOkResponse({ type: ReviewListResponseDto })
  public async getList(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
    @Query() query: GetReviewsQuery,
  ): Promise<ReviewListResponseDto> {
    return this.reviewService.getListByMedia(mediaId, query, req.user?.userId);
  }

  @Auth()
  @Get('me')
  @ApiOkResponse({ type: MyReviewResponseDto })
  public async getMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
  ): Promise<MyReviewResponseDto> {
    return this.reviewService.getMine(req.user.userId, mediaId);
  }

  @Auth()
  @Throttle(REVIEW_WRITE_THROTTLE)
  @Put('me')
  @ApiOkResponse({ type: ReviewResponseDto })
  public async upsertMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
    @Body() body: UpsertReviewDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewService.upsertMine(req.user.userId, mediaId, body);
  }

  @Auth()
  @Throttle(REVIEW_WRITE_THROTTLE)
  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async deleteMine(
    @Req() req: Request,
    @Param('mediaId') mediaId: string,
  ): Promise<void> {
    await this.reviewService.deleteMine(req.user.userId, mediaId);
  }

  // * moderation. must stay below the 'me' routes, otherwise ':reviewId' would catch them
  @Auth(UserRole.ADMIN)
  @Delete(':reviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async deleteAny(
    @Param('mediaId') mediaId: string,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    await this.reviewService.deleteAny(mediaId, reviewId);
  }
}
