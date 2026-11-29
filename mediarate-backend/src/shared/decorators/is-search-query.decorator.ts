import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from '@/shared/const/search.const';

export function IsSearchQuery() {
  return applyDecorators(
    Transform(({ value }: { value: unknown }) =>
      typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value,
    ),
    IsString(),
    IsNotEmpty(),
    MinLength(SEARCH_QUERY_MIN_LENGTH),
    MaxLength(SEARCH_QUERY_MAX_LENGTH),
  );
}
