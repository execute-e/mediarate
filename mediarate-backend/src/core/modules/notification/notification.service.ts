import { Injectable, NotFoundException } from '@nestjs/common';
import { REALTIME_EVENTS } from '../realtime/realtime.const';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { GetNotificationsQuery } from './dto/get-notifications.dto';
import {
  NotificationDataDto,
  NotificationResponseDto,
} from './dto/notification-response.dto';
import {
  NotificationRecord,
  NotificationRepository,
} from './notification.repository';

type Sanction = Awaited<
  ReturnType<NotificationRepository['findSanctions']>
>[number];

// * the stored data says what could be done when it happened, the sanction
// * says whether it still can
function toResponse(
  { id, type, data, readAt, createdAt }: NotificationRecord,
  sanction?: Sanction,
): NotificationResponseDto {
  const stored = data as unknown as NotificationDataDto;
  const isBlock = type === 'CONTENT_BLOCKED';

  return {
    id,
    type,
    data: {
      ...stored,
      canAppeal: stored.canAppeal && !sanction?.appeal && !sanction?.revokedAt,
    },
    appealStatus: isBlock ? (sanction?.appeal?.status ?? null) : null,
    readAt,
    createdAt,
  };
}

@Injectable()
export class NotificationService {
  public constructor(
    private readonly repository: NotificationRepository,
    private readonly realtime: RealtimeGateway,
  ) {}

  public async getPage(userId: string, { page, limit }: GetNotificationsQuery) {
    const { items, total } = await this.repository.getPage(userId, page, limit);

    const sanctionIdOf = (n: NotificationRecord) =>
      (n.data as unknown as NotificationDataDto).sanctionId;

    const sanctions = await this.repository.findSanctions(
      items.map(sanctionIdOf).filter((id) => id !== null),
    );
    const byId = new Map(sanctions.map((s) => [s.id, s]));

    return {
      items: items.map((n) => toResponse(n, byId.get(sanctionIdOf(n) ?? ''))),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // * to be called after the transaction that created it has committed
  public publish(notification: NotificationRecord) {
    this.realtime.emitToUser(
      notification.userId,
      REALTIME_EVENTS.notificationNew,
      toResponse(notification),
    );
  }

  public async countUnread(userId: string) {
    return { count: await this.repository.countUnread(userId) };
  }

  public async markRead(userId: string, id: string) {
    if (!(await this.repository.exists(userId, id))) {
      throw new NotFoundException('Notification not found');
    }
    await this.repository.markRead(userId, id);
  }

  public async markAllRead(userId: string) {
    await this.repository.markRead(userId);
  }
}
