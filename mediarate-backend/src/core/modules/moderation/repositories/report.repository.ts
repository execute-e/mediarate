import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { ReportStatus } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import { ReportTarget } from '../types/moderation.types';

@Injectable()
export class ReportRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public transaction<T>(run: (tx: Prisma.TransactionClient) => Promise<T>) {
    return this.prisma.$transaction(run);
  }

  public create(
    tx: Prisma.TransactionClient,
    data: Prisma.ReportUncheckedCreateInput,
  ) {
    return tx.report.create({ data, select: { id: true } });
  }

  public findById(id: string) {
    return this.prisma.report.findUnique({ where: { id } });
  }

  // * only pending ones change, so a report can't be resolved twice.
  // * returns what this call resolved
  public resolvePending(
    tx: Prisma.TransactionClient,
    { targetType, targetId }: ReportTarget,
    status: ReportStatus,
    resolvedById: string,
  ) {
    return tx.report.updateManyAndReturn({
      where: { targetType, targetId, status: 'PENDING' },
      data: { status, resolvedById, resolvedAt: new Date() },
      select: { id: true, reporterId: true },
    });
  }

  public resolveOne(
    tx: Prisma.TransactionClient,
    id: string,
    status: ReportStatus,
    resolvedById: string,
  ) {
    return tx.report.updateMany({
      where: { id, status: 'PENDING' },
      data: { status, resolvedById, resolvedAt: new Date() },
    });
  }

  public addRating(
    tx: Prisma.TransactionClient,
    userIds: string[],
    points: number,
  ) {
    return tx.user.updateMany({
      where: { id: { in: userIds } },
      data: { rating: { increment: points } },
    });
  }

  public createSanction(
    tx: Prisma.TransactionClient,
    data: Prisma.SanctionUncheckedCreateInput,
  ) {
    return tx.sanction.create({ data, select: { id: true } });
  }

  public deleteResolvedBefore(date: Date) {
    return this.prisma.report.deleteMany({
      where: { status: { not: 'PENDING' }, resolvedAt: { lt: date } },
    });
  }
}
