import { MediaType, ReportReason } from '@/generated/prisma/enums';
import { TrimToUndefined } from '@/shared/decorators/trim-to-undefined.decorator';
import { PaginationQuery } from '@/shared/dto/search-pagination.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  REPORT_TARGET_SORT,
  ReportTargetSort,
} from '../../const/moderation.const';

export class GetReportTargetsQuery extends PaginationQuery() {
  @ApiPropertyOptional({ enum: REPORT_TARGET_SORT, default: 'day' })
  @IsOptional()
  @IsIn(REPORT_TARGET_SORT)
  sort: ReportTargetSort = 'day';

  @ApiPropertyOptional({ description: 'Part of a title or a username' })
  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ enum: ReportReason })
  @IsOptional()
  @IsEnum(ReportReason)
  reason?: ReportReason;

  @ApiPropertyOptional({ enum: MediaType, description: 'Only for MEDIA' })
  @IsOptional()
  @IsEnum(MediaType)
  mediaType?: MediaType;
}
