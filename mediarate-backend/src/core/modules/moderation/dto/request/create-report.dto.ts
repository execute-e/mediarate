import { ReportReason, ReportTargetType } from '@/generated/prisma/enums';
import { TrimToUndefined } from '@/shared/decorators/trim-to-undefined.decorator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { REPORT_COMMENT_MAX_LENGTH } from '../../const/moderation.const';

export class CreateReportDto {
  @ApiProperty({ enum: ReportTargetType })
  @IsEnum(ReportTargetType)
  targetType: ReportTargetType;

  @ApiProperty({ description: 'Id of the media, review, list or user' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  targetId: string;

  @ApiProperty({ enum: ReportReason })
  @IsEnum(ReportReason)
  reason: ReportReason;

  @ApiPropertyOptional({ maxLength: REPORT_COMMENT_MAX_LENGTH })
  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(REPORT_COMMENT_MAX_LENGTH)
  comment?: string;
}
