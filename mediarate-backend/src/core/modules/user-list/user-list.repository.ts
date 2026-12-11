import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { ReactionKind } from '@/shared/lib/reactions';
import { VISIBLE_LIST, VISIBLE_MEDIA } from '@/shared/lib/visibility';
import { Injectable } from '@nestjs/common';
import { USER_LIST_ITEM_SELECT, userListSelect } from './const/user-list.const';
import { SaveUserListDto } from './dto/request/save-user-list.dto';

@Injectable()
export class UserListRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getPage(
    filter: Prisma.UserListWhereInput,
    page: number,
    limit: number,
    viewerId?: string,
  ) {
    // * AND: both may filter by the owner
    const where: Prisma.UserListWhereInput = { AND: [filter, VISIBLE_LIST] };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.userList.findMany({
        where,
        select: userListSelect(viewerId),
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
      where: { userId, hiddenAt: null },
      select: userListSelect(userId),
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
        ...VISIBLE_LIST,
        id,
        OR: [{ isPublic: true }, ...(viewerId ? [{ userId: viewerId }] : [])],
      },
      select: userListSelect(viewerId),
    });
  }

  // * a list that was made private disappears from favorites until it's public again
  public async getFavorites(userId: string, page: number, limit: number) {
    const where: Prisma.ListFavoriteWhereInput = {
      userId,
      list: { ...VISIBLE_LIST, isPublic: true },
    };

    const [favorites, total] = await this.prisma.$transaction([
      this.prisma.listFavorite.findMany({
        where,
        select: { list: { select: userListSelect(userId) } },
        orderBy: [{ createdAt: 'desc' }, { listId: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.listFavorite.count({ where }),
    ]);

    return { items: favorites.map(({ list }) => list), total };
  }

  public findReactionTarget(id: string) {
    return this.prisma.userList.findUnique({
      where: { id, ...VISIBLE_LIST },
      select: { userId: true, isPublic: true },
    });
  }

  // * skipDuplicates: repeating the request changes nothing
  public addReaction(
    kind: ReactionKind,
    data: { userId: string; listId: string; authorId: string },
  ) {
    return kind === 'like'
      ? this.prisma.listLike.createMany({ data, skipDuplicates: true })
      : this.prisma.listFavorite.createMany({ data, skipDuplicates: true });
  }

  public removeReaction(kind: ReactionKind, userId: string, listId: string) {
    const where = { userId, listId };

    return kind === 'like'
      ? this.prisma.listLike.deleteMany({ where })
      : this.prisma.listFavorite.deleteMany({ where });
  }

  public countByUser(userId: string) {
    return this.prisma.userList.count({ where: { userId } });
  }

  public create(userId: string, data: SaveUserListDto) {
    return this.prisma.userList.create({
      data: { ...data, userId },
      select: userListSelect(userId),
    });
  }

  // * throws "record not found" if the list isn't this user's.
  // * a hidden list can't be changed by its owner either
  public update(id: string, userId: string, data: SaveUserListDto) {
    return this.prisma.userList.update({
      where: { id, userId, hiddenAt: null },
      data: { ...data, description: data.description ?? null },
      select: userListSelect(userId),
    });
  }

  public delete(id: string, userId: string) {
    return this.prisma.userList.deleteMany({
      where: { id, userId, hiddenAt: null },
    });
  }

  public findOwned(id: string, userId: string) {
    return this.prisma.userList.findFirst({
      where: { id, userId, hiddenAt: null },
      select: { id: true, _count: { select: { items: true } } },
    });
  }

  public findVisibleMedia(mediaId: string) {
    return this.prisma.media.findUnique({
      where: { id: mediaId, ...VISIBLE_MEDIA },
      select: { id: true },
    });
  }

  public hasItem(listId: string, mediaId: string) {
    return this.prisma.userListItem.findUnique({
      where: { listId_mediaId: { listId, mediaId } },
      select: { id: true },
    });
  }

  public async getItems(listId: string, page: number, limit: number) {
    const where: Prisma.UserListItemWhereInput = {
      listId,
      media: VISIBLE_MEDIA,
    };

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
