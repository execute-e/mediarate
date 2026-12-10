import { PaginationQuery } from '@/shared/dto/search-pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetUserListsQuery extends PaginationQuery({
  defaultLimit: 12,
  maxLimit: 50,
}) {}

export class GetListItemsQuery extends PaginationQuery({
  defaultLimit: 20,
  maxLimit: 50,
}) {}

export class GetMyListsQuery {
  // * marks the lists that already have this media
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mediaId?: string;
}
