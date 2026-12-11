import { MediaStatusType } from '@/generated/prisma/enums';
import { isForeignKeyViolation } from '@/shared/utils/prisma-errors';
import { Injectable, NotFoundException } from '@nestjs/common';
import { GetUserStatusesQuery } from './dto/request/get-user-statuses.dto';
import { MediaStatusRepository } from './media-status.repository';

@Injectable()
export class MediaStatusService {
  public constructor(private readonly repository: MediaStatusRepository) {}

  public async getListByUser(username: string, query: GetUserStatusesQuery) {
    const { items, total } = await this.repository.getListByUser(
      username,
      query,
    );

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  public async getMine(userId: string, mediaId: string) {
    const status = await this.repository.findByUserAndMedia(userId, mediaId);
    return { status };
  }

  public async setMine(
    userId: string,
    mediaId: string,
    status: MediaStatusType,
  ) {
    if (!(await this.repository.findVisibleMedia(mediaId))) {
      throw new NotFoundException('Media not found');
    }

    try {
      return await this.repository.upsert(userId, mediaId, status);
    } catch (e) {
      // * mediaId points to a media that doesn't exist
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Media not found');
      }
      throw e;
    }
  }

  public async deleteMine(userId: string, mediaId: string) {
    await this.repository.deleteByUserAndMedia(userId, mediaId);
  }
}
