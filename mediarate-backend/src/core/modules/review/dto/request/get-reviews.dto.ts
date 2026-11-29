import { PaginationQuery } from '@/shared/dto/search-pagination.dto';

export class GetReviewsQuery extends PaginationQuery({
  defaultLimit: 10,
  maxLimit: 50,
}) {}
