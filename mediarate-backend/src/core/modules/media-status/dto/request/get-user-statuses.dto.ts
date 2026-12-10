import { MediaStatusType } from '@/generated/prisma/enums';
import { PaginationQuery } from '@/shared/dto/search-pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export class GetUserStatusesQuery extends PaginationQuery({
  defaultLimit: 20,
  maxLimit: 50,
}) {
  // * no status: every list at once
  @ApiPropertyOptional({ enum: MediaStatusType })
  @IsOptional()
  @IsEnum(MediaStatusType)
  status?: MediaStatusType;
}
