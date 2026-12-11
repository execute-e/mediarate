import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BanRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async isBanned(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { bannedAt: true },
    });
    return Boolean(user?.bannedAt);
  }

  // * the sanction behind the current ban, with its appeal if there is one
  public findActiveSanction(userId: string) {
    return this.prisma.sanction.findFirst({
      where: { targetType: 'USER', targetId: userId, revokedAt: null },
      orderBy: { createdAt: 'desc' },
      select: { id: true, appeal: { select: { status: true } } },
    });
  }
}
