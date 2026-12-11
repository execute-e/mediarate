import {
  AppealStatus,
  NotificationType,
  ReportReason,
  ReportTargetType,
} from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class NotificationDataDto {
  @ApiProperty({ enum: ReportTargetType }) targetType: ReportTargetType;
  @ApiProperty() targetTitle: string;
  @ApiProperty({ enum: ReportReason }) reason: ReportReason;
  @ApiProperty({
    description:
      '-50 when blocked, 50 when restored, 15 / -10 for your report, else 0',
  })
  ratingDelta: number;
  // * null in the notifications about your own report
  @ApiProperty({ type: String, nullable: true }) sanctionId: string | null;
  @ApiProperty({ description: 'False once an appeal has been sent' })
  canAppeal: boolean;
}

export class NotificationResponseDto {
  @ApiProperty() id: string;
  @ApiProperty({ enum: NotificationType }) type: NotificationType;
  @ApiProperty({ type: NotificationDataDto }) data: NotificationDataDto;
  // * only on CONTENT_BLOCKED: what happened to the appeal, if one was sent
  @ApiProperty({ enum: AppealStatus, nullable: true })
  appealStatus: AppealStatus | null;
  @ApiProperty({ type: Date, nullable: true }) readAt: Date | null;
  @ApiProperty() createdAt: Date;
}

export class NotificationListResponseDto {
  @ApiProperty({ type: [NotificationResponseDto] })
  items: NotificationResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

export class UnreadCountResponseDto {
  @ApiProperty() count: number;
}
