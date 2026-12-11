import {
  AppealStatus,
  ReportReason,
  ReportTargetType,
} from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';
import { ModerationUserDto } from './report-response.dto';

export class SanctionDto {
  @ApiProperty() id: string;
  @ApiProperty({ enum: ReportTargetType }) targetType: ReportTargetType;
  @ApiProperty() targetId: string;
  @ApiProperty() targetTitle: string;
  @ApiProperty({ enum: ReportReason }) reason: ReportReason;
  @ApiProperty() ratingPenalty: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: Date, nullable: true }) revokedAt: Date | null;
}

export class AdminAppealDto {
  @ApiProperty() id: string;
  @ApiProperty() text: string;
  @ApiProperty({ enum: AppealStatus }) status: AppealStatus;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: Date, nullable: true }) resolvedAt: Date | null;
  @ApiProperty({ type: ModerationUserDto }) user: ModerationUserDto;
  @ApiProperty({ type: SanctionDto }) sanction: SanctionDto;
}

export class AdminAppealListResponseDto {
  @ApiProperty({ type: [AdminAppealDto] }) items: AdminAppealDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
