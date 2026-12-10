import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { Injectable } from '@nestjs/common';
import {
  USER_LIST_ITEM_SELECT,
  USER_LIST_SELECT,
} from './const/user-list.const';
import { SaveUserListDto } from './dto/request/save-user-list.dto';

@Injectable()
export class UserListRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getPage(
    where: Prisma.UserListWhereInput,
    page: number,
    limit: number,
  ) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.userList.findMany({
        where,
        select: USER_LIST_SELECT,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.userList.count({ where }),
    ]);

    return { items, total };
  }

  public getAllByUser(userId: string) {
    return this.prisma.userList.findMany({
      where: { userId },
      select: USER_LIST_SELECT,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
    });
  }

  public async getListIdsWithMedia(userId: string, mediaId: string) {
    const items = await this.prisma.userListItem.findMany({
      where: { mediaId, list: { userId } },
      select: { listId: true },
    });
    return new Set(items.map((item) => item.listId));
  }

  // * a private list is found only by its owner
  public findVisible(id: string, viewerId?: string) {
    return this.prisma.userList.findFirst({
      where: {
        id,
        OR: [{ isPublic: true }, ...(viewerId ? [{ userId: viewerId }] : [])],
      },
      select: USER_LIST_SELECT,
    });
  }

  public countByUser(userId: string) {
    return this.prisma.userList.count({ where: { userId } });
  }

  public create(userId: string, data: SaveUserListDto) {
    return this.prisma.userList.create({
      data: { ...data, userId },
      select: USER_LIST_SELECT,
    });
  }

  // * throws "record not found" if the list isn't this user's
  public update(id: string, userId: string, data: SaveUserListDto) {
    return this.prisma.userList.update({
      where: { id, userId },
      data: { ...data, description: data.description ?? null },
      select: USER_LIST_SELECT,
    });
  }

  public delete(id: string, userId: string) {
    return this.prisma.userList.deleteMany({ where: { id, userId } });
  }

  public findOwned(id: string, userId: string) {
    return this.prisma.userList.findFirst({
      where: { id, userId },
      select: { id: true, _count: { select: { items: true } } },
    });
  }

  public hasItem(listId: string, mediaId: string) {
    return this.prisma.userListItem.findUnique({
      where: { listId_mediaId: { listId, mediaId } },
      select: { id: true },
    });
  }

  public async getItems(listId: string, page: number, limit: number) {
    const where: Prisma.UserListItemWhereInput = { listId };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.userListItem.findMany({
        where,
        select: USER_LIST_ITEM_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.userListItem.count({ where }),
    ]);

    return { items, total };
  }

  public addItem(listId: string, mediaId: string) {
    return this.prisma.$transaction([
      // * upsert: two quick clicks must not end in a unique violation
      this.prisma.userListItem.upsert({
        where: { listId_mediaId: { listId, mediaId } },
        create: { listId, mediaId },
        update: {},
      }),
      this.touch(listId),
    ]);
  }

  public async removeItem(listId: string, mediaId: string) {
    const { count } = await this.prisma.userListItem.deleteMany({
      where: { listId, mediaId },
    });
    if (count > 0) await this.touch(listId);
  }

  private touch(id: string) {
    return this.prisma.userList.update({
      where: { id },
      data: { updatedAt: new Date() },
      select: { id: true },
    });
  }
}
