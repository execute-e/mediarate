import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { AppealStatus } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';

const ADMIN_APPEAL_SELECT = {
  id: true,
  text: true,
  status: true,
  createdAt: true,
  resolvedAt: true,
  user: {
    select: { id: true, username: true, displayName: true, avatarUrl: true },
  },
  sanction: {
    select: {
      id: true,
      targetType: true,
      targetId: true,
      targetTitle: true,
      reason: true,
      ratingPenalty: true,
      createdAt: true,
      revokedAt: true,
    },
  },
} as const satisfies Prisma.AppealSelect;

@Injectable()
export class AppealRepository {
  public constructor(private readonly prisma: PrismaService) {}

  // * only your own, and only while it is still in force
  public findOwnSanction(id: string, userId: string) {
    return this.prisma.sanction.findFirst({
      where: { id, userId, revokedAt: null },
      select: { id: true },
    });
  }

  public create(sanctionId: string, userId: string, text: string) {
    return this.prisma.appeal.create({
      data: { sanctionId, userId, text },
      select: { id: true },
    });
  }

  public async getPage(
    status: AppealStatus | undefined,
    page: number,
    limit: number,
  ) {
    const where: Prisma.AppealWhereInput = { status };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.appeal.findMany({
        where,
        select: ADMIN_APPEAL_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.appeal.count({ where }),
    ]);

    return { items, total };
  }

  public findById(id: string) {
    return this.prisma.appeal.findUnique({
      where: { id },
      include: { sanction: true },
    });
  }

  // * only a pending one changes: two admins can't both resolve it
  public resolve(
    tx: Prisma.TransactionClient,
    id: string,
    status: AppealStatus,
    resolvedById: string,
  ) {
    return tx.appeal.updateMany({
      where: { id, status: 'PENDING' },
      data: { status, resolvedById, resolvedAt: new Date() },
    });
  }

  public revokeSanction(tx: Prisma.TransactionClient, id: string) {
    return tx.sanction.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
