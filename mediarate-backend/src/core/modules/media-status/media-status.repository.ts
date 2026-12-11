import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { MediaStatusType } from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import { ACTIVE_USER, VISIBLE_MEDIA } from '@/shared/lib/visibility';
import {
  MEDIA_STATUS_SELECT,
  MEDIA_STATUS_WITH_MEDIA_SELECT,
} from './const/media-status.const';
import { GetUserStatusesQuery } from './dto/request/get-user-statuses.dto';

@Injectable()
export class MediaStatusRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getListByUser(username: string, query: GetUserStatusesQuery) {
    const { page, limit, status } = query;
    const where: Prisma.MediaStatusWhereInput = {
      user: { ...ACTIVE_USER, username },
      media: VISIBLE_MEDIA,
      status,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.mediaStatus.findMany({
        where,
        select: MEDIA_STATUS_WITH_MEDIA_SELECT,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.mediaStatus.count({ where }),
    ]);

    return { items, total };
  }

  public findByUserAndMedia(userId: string, mediaId: string) {
    return this.prisma.mediaStatus.findUnique({
      where: { userId_mediaId: { userId, mediaId }, media: VISIBLE_MEDIA },
      select: MEDIA_STATUS_SELECT,
    });
  }

  public findVisibleMedia(mediaId: string) {
    return this.prisma.media.findUnique({
      where: { id: mediaId, ...VISIBLE_MEDIA },
      select: { id: true },
    });
  }

  public upsert(userId: string, mediaId: string, status: MediaStatusType) {
    return this.prisma.mediaStatus.upsert({
      where: { userId_mediaId: { userId, mediaId } },
      create: { userId, mediaId, status },
      update: { status },
      select: MEDIA_STATUS_SELECT,
    });
  }

  public deleteByUserAndMedia(userId: string, mediaId: string) {
    // * deleteMany doesn't throw when there is nothing to delete
    return this.prisma.mediaStatus.deleteMany({ where: { userId, mediaId } });
  }
}
