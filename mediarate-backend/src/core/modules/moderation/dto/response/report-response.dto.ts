import {
  MediaType,
  ReportReason,
  ReportStatus,
  ReportTargetType,
} from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class CreatedResponseDto {
  @ApiProperty() id: string;
}

export class ModerationUserDto {
  @ApiProperty() id: string;
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
}

export class ReportCountsDto {
  // * pending reports only
  @ApiProperty() total: number;
  @ApiProperty() lastHour: number;
  @ApiProperty() lastDay: number;
}

export class AdminReportDto {
  @ApiProperty() id: string;
  @ApiProperty({ enum: ReportTargetType }) targetType: ReportTargetType;
  @ApiProperty() targetId: string;
  // * null when the target no longer exists
  @ApiProperty({ type: String, nullable: true }) targetTitle: string | null;
  @ApiProperty({ enum: ReportReason }) reason: ReportReason;
  @ApiProperty({ type: String, nullable: true }) comment: string | null;
  @ApiProperty({ enum: ReportStatus }) status: ReportStatus;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: Date, nullable: true }) resolvedAt: Date | null;
  @ApiProperty({ type: ModerationUserDto }) reporter: ModerationUserDto;
}

export class AdminReportListResponseDto {
  @ApiProperty({ type: [AdminReportDto] }) items: AdminReportDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

export class AdminTargetReportsResponseDto {
  @ApiProperty({ type: [AdminReportDto] }) items: AdminReportDto[];
  @ApiProperty({ type: String, nullable: true }) nextCursor: string | null;
}

export class ReportedTargetDto {
  @ApiProperty() targetId: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({
    description:
      'Media type, title of the reviewed media, "N titles" or @username',
  })
  subtitle: string;
  @ApiProperty({ type: String, nullable: true, description: 'Username' })
  author: string | null;
  @ApiProperty({ type: ReportCountsDto }) counts: ReportCountsDto;
  @ApiProperty() latestReportAt: Date;
}

export class ReportedTargetListResponseDto {
  @ApiProperty({ type: [ReportedTargetDto] }) items: ReportedTargetDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

export class ReportTargetSummaryDto {
  @ApiProperty({ enum: ReportTargetType }) targetType: ReportTargetType;
  @ApiProperty() targetId: string;
  @ApiProperty() title: string;
  @ApiProperty() subtitle: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Media description, review text or list description',
  })
  description: string | null;
  @ApiProperty({ type: ModerationUserDto, nullable: true })
  author: ModerationUserDto | null;
  @ApiProperty({ description: 'Not visible to the public (hidden or banned)' })
  isHidden: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: ReportCountsDto }) counts: ReportCountsDto;

  // * the media page to link to: the media itself, or the reviewed one
  @ApiProperty({ type: String, nullable: true }) mediaId: string | null;
  @ApiProperty({ enum: MediaType, nullable: true }) mediaType: MediaType | null;
  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'REVIEW: the score. USER: reputation',
  })
  rating: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'LIST only' })
  itemsCount: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'USER only' })
  reviewsCount: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'USER only' })
  listsCount: number | null;
  @ApiProperty({ type: Number, nullable: true, description: 'USER only' })
  followersCount: number | null;
}
