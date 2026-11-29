import { IsSearchQuery } from '@/shared/decorators/is-search-query.decorator';
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from '@/shared/const/search.const';
import { ApiProperty } from '@nestjs/swagger';

export class SearchMediaByTitleQuery {
  @ApiProperty({
    minLength: SEARCH_QUERY_MIN_LENGTH,
    maxLength: SEARCH_QUERY_MAX_LENGTH,
  })
  @IsSearchQuery()
  searchQuery: string;
}
