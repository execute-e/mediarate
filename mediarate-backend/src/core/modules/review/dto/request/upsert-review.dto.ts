import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateBy,
} from 'class-validator';
import {
  REVIEW_CONTENT_MAX_LENGTH,
  REVIEW_RATING_MAX,
  REVIEW_RATING_MIN,
  REVIEW_TITLE_MAX_LENGTH,
} from '../../const/review.const';

// * "   " and "" mean "no text", so they become undefined
const TrimToUndefined = () =>
  Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    return value.trim() || undefined;
  });

// * same rule as the db check: a title only makes sense together with text
const RequiresContent = () =>
  ValidateBy({
    name: 'requiresContent',
    validator: {
      validate: (_value, args) =>
        (args?.object as UpsertReviewDto).content !== undefined,
      defaultMessage: () => 'title can only be set together with content',
    },
  });

export class UpsertReviewDto {
  @ApiProperty({ minimum: REVIEW_RATING_MIN, maximum: REVIEW_RATING_MAX })
  @IsInt()
  @Min(REVIEW_RATING_MIN)
  @Max(REVIEW_RATING_MAX)
  rating: number;

  @ApiPropertyOptional({ maxLength: REVIEW_TITLE_MAX_LENGTH })
  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(REVIEW_TITLE_MAX_LENGTH)
  @RequiresContent()
  title?: string;

  @ApiPropertyOptional({ maxLength: REVIEW_CONTENT_MAX_LENGTH })
  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(REVIEW_CONTENT_MAX_LENGTH)
  content?: string;
}
