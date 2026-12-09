import { MediaType } from '@/generated/prisma/enums';
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from '@/shared/const/search.const';
import { IsSearchQuery } from '@/shared/decorators/is-search-query.decorator';
import { ToUpperCase } from '@/shared/decorators/to-upper-case.decorator';
import { PaginationQuery } from '@/shared/dto/search-pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import {
  DEFAULT_MEDIA_SORT,
  MEDIA_RATING_MAX,
  MEDIA_RATING_MIN,
  MEDIA_SORT,
  MEDIA_YEAR_MAX,
  MEDIA_YEAR_MIN,
  type MediaSort,
} from '../../const/media.const';

export class GetMediaListQuery extends PaginationQuery() {
  // * no type means every type at once
  @ApiPropertyOptional({ enum: MediaType })
  @IsOptional()
  @ToUpperCase()
  @IsEnum(MediaType)
  type?: MediaType;

  @ApiPropertyOptional({ enum: MEDIA_SORT, default: DEFAULT_MEDIA_SORT })
  @IsOptional()
  @IsIn(MEDIA_SORT)
  sort: MediaSort = DEFAULT_MEDIA_SORT;

  @ApiPropertyOptional({
    minLength: SEARCH_QUERY_MIN_LENGTH,
    maxLength: SEARCH_QUERY_MAX_LENGTH,
  })
  @IsOptional()
  @IsSearchQuery()
  search?: string;

  @ApiPropertyOptional({ minimum: MEDIA_YEAR_MIN, maximum: MEDIA_YEAR_MAX })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(MEDIA_YEAR_MIN)
  @Max(MEDIA_YEAR_MAX)
  yearFrom?: number;

  @ApiPropertyOptional({ minimum: MEDIA_YEAR_MIN, maximum: MEDIA_YEAR_MAX })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(MEDIA_YEAR_MIN)
  @Max(MEDIA_YEAR_MAX)
  yearTo?: number;

  @ApiPropertyOptional({ minimum: MEDIA_RATING_MIN, maximum: MEDIA_RATING_MAX })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(MEDIA_RATING_MIN)
  @Max(MEDIA_RATING_MAX)
  minRating?: number;
}
