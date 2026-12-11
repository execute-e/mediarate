import { AppealStatus } from '@/generated/prisma/enums';
import { PaginationQuery } from '@/shared/dto/search-pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export class GetAppealsQuery extends PaginationQuery() {
  @ApiPropertyOptional({ enum: AppealStatus })
  @IsOptional()
  @IsEnum(AppealStatus)
  status?: AppealStatus;
}
