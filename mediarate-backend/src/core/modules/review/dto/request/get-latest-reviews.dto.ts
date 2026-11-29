import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  LATEST_REVIEWS_DEFAULT_LIMIT,
  LATEST_REVIEWS_MAX_LIMIT,
} from '../../const/review.const';

export class GetLatestReviewsQuery {
  @ApiPropertyOptional({
    default: LATEST_REVIEWS_DEFAULT_LIMIT,
    minimum: 1,
    maximum: LATEST_REVIEWS_MAX_LIMIT,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(LATEST_REVIEWS_MAX_LIMIT)
  limit: number = LATEST_REVIEWS_DEFAULT_LIMIT;
}
