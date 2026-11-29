import { MediaType } from '@/generated/prisma/enums';
import { ToUpperCase } from '@/shared/decorators/to-upper-case.decorator';
import { IsSearchQuery } from '@/shared/decorators/is-search-query.decorator';
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from '@/shared/const/search.const';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class SearchMissingMediaQuery {
  @ApiProperty({
    minLength: SEARCH_QUERY_MIN_LENGTH,
    maxLength: SEARCH_QUERY_MAX_LENGTH,
  })
  @IsSearchQuery()
  searchQuery: string;

  @ApiProperty({ enum: MediaType })
  @ToUpperCase()
  @IsEnum(MediaType)
  type: MediaType;
}
