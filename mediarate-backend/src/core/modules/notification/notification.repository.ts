import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { NotificationType } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import { NotificationDataDto } from './dto/notification-response.dto';

const NOTIFICATION_SELECT = {
  id: true,
  userId: true,
  type: true,
  data: true,
  readAt: true,
  createdAt: true,
} as const satisfies Prisma.NotificationSelect;

export type NotificationRecord = Prisma.NotificationGetPayload<{
  select: typeof NOTIFICATION_SELECT;
}>;

@Injectable()
export class NotificationRepository {
  public constructor(private readonly prisma: PrismaService) {}

  // * part of the moderation transaction that causes it
  public create(
    tx: Prisma.TransactionClient,
    userId: string,
    type: NotificationType,
    data: NotificationDataDto,
  ) {
    return tx.notification.create({
      data: { userId, type, data: { ...data } },
      select: NOTIFICATION_SELECT,
    });
  }

  public createForEach(
    tx: Prisma.TransactionClient,
    userIds: string[],
    type: NotificationType,
    data: NotificationDataDto,
  ) {
    return tx.notification.createManyAndReturn({
      data: userIds.map((userId) => ({ userId, type, data: { ...data } })),
      select: NOTIFICATION_SELECT,
    });
  }

  public async getPage(userId: string, page: number, limit: number) {
    const where: Prisma.NotificationWhereInput = { userId };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        select: NOTIFICATION_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { items, total };
  }

  public findSanctions(ids: string[]) {
    return this.prisma.sanction.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        revokedAt: true,
        appeal: { select: { status: true } },
      },
    });
  }

  public countUnread(userId: string) {
    return this.prisma.notification.count({
      where: { userId, readAt: null },
    });
  }

  public exists(userId: string, id: string) {
    return this.prisma.notification.findFirst({
      where: { id, userId },
      select: { id: true },
    });
  }

  public markRead(userId: string, id?: string) {
    return this.prisma.notification.updateMany({
      where: { userId, id, readAt: null },
      data: { readAt: new Date() },
    });
  }
}
