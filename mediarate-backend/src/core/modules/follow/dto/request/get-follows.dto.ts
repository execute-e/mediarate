import { PaginationQuery } from '@/shared/dto/search-pagination.dto';

export class GetFollowsQuery extends PaginationQuery({
  defaultLimit: 20,
  maxLimit: 50,
}) {}
