import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { Injectable } from '@nestjs/common';
import { ReportTarget } from '../types/moderation.types';

const HOUR_MS = 60 * 60 * 1000;

@Injectable()
export class ReportCountsRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public hasPending({ targetType, targetId }: ReportTarget) {
    return this.prisma.report
      .findFirst({
        where: { targetType, targetId, status: 'PENDING' },
        select: { id: true },
      })
      .then(Boolean);
  }

  public async countPending({ targetType, targetId }: ReportTarget) {
    const where: Prisma.ReportWhereInput = {
      targetType,
      targetId,
      status: 'PENDING',
    };
    const since = (ms: number) => ({
      ...where,
      createdAt: { gt: new Date(Date.now() - ms) },
    });

    const [total, lastHour, lastDay] = await this.prisma.$transaction([
      this.prisma.report.count({ where }),
      this.prisma.report.count({ where: since(HOUR_MS) }),
      this.prisma.report.count({ where: since(24 * HOUR_MS) }),
    ]);

    return { total, lastHour, lastDay };
  }
}
