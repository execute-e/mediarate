import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

interface PaginationOptions {
  defaultLimit?: number;
  maxLimit?: number;
}

export function PaginationQuery({
  defaultLimit = 20,
  maxLimit = 100,
}: PaginationOptions = {}) {
  class PaginationQueryClass {
    @ApiPropertyOptional({ default: 1, minimum: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @ApiPropertyOptional({
      default: defaultLimit,
      minimum: 1,
      maximum: maxLimit,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(maxLimit)
    limit: number = defaultLimit;
  }

  return PaginationQueryClass;
}
