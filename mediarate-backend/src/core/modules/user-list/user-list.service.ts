import { Prisma } from '@/generated/prisma/client';
import { ReactionKind, withReactionFields } from '@/shared/lib/reactions';
import {
  isForeignKeyViolation,
  isRecordNotFound,
} from '@/shared/utils/prisma-errors';
import { VISIBLE_MEDIA } from '@/shared/lib/visibility';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LIST_ITEMS_MAX,
  LISTS_PER_USER_MAX,
  userListSelect,
} from './const/user-list.const';
import {
  GetListItemsQuery,
  GetUserListsQuery,
} from './dto/request/get-user-lists.dto';
import { SaveUserListDto } from './dto/request/save-user-list.dto';
import { UserListRepository } from './user-list.repository';
import { ReportEventsService } from '../moderation/report-events/report-events.service';

type UserListRecord = Prisma.UserListGetPayload<{
  select: ReturnType<typeof userListSelect>;
}>;

function toResponse({ items, ...list }: UserListRecord) {
  return {
    ...withReactionFields(list),
    itemsCount: list._count.items,
    previewImages: items.flatMap(({ media }) => media.imageUrl ?? []),
  };
}

@Injectable()
export class UserListService {
  public constructor(
    private readonly repository: UserListRepository,
    private readonly reportEvents: ReportEventsService,
  ) {}

  // * empty lists have nothing to show, so they stay out of the public feed
  public getPublic(query: GetUserListsQuery, viewerId?: string) {
    return this.getPage(
      { isPublic: true, items: { some: { media: VISIBLE_MEDIA } } },
      query,
      viewerId,
    );
  }

  public getPublicByUser(
    username: string,
    query: GetUserListsQuery,
    viewerId?: string,
  ) {
    return this.getPage(
      { isPublic: true, user: { username } },
      query,
      viewerId,
    );
  }

  public async getFavorites(userId: string, query: GetUserListsQuery) {
    const { items, total } = await this.repository.getFavorites(
      userId,
      query.page,
      query.limit,
    );

    return this.toPage(items, total, query);
  }

  public async addReaction(kind: ReactionKind, userId: string, listId: string) {
    const list = await this.repository.findReactionTarget(listId);
    // * someone else's private list is reported as missing
    if (!list || (!list.isPublic && list.userId !== userId)) {
      throw new NotFoundException('List not found');
    }
    if (list.userId === userId) {
      throw new BadRequestException(`You can't ${kind} your own list`);
    }

    try {
      await this.repository.addReaction(kind, {
        userId,
        listId,
        authorId: list.userId,
      });
    } catch (e) {
      // * deleted between the check and the insert
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('List not found');
      }
      throw e;
    }
  }

  public async removeReaction(
    kind: ReactionKind,
    userId: string,
    listId: string,
  ) {
    await this.repository.removeReaction(kind, userId, listId);
  }

  public async getMine(userId: string, mediaId?: string) {
    const [lists, withMedia] = await Promise.all([
      this.repository.getAllByUser(userId),
      mediaId ? this.repository.getListIdsWithMedia(userId, mediaId) : null,
    ]);

    return {
      items: lists.map((list) => ({
        ...toResponse(list),
        containsMedia: withMedia?.has(list.id) ?? false,
      })),
    };
  }

  public async getById(id: string, viewerId?: string) {
    const list = await this.repository.findVisible(id, viewerId);
    if (!list) throw new NotFoundException('List not found');

    return toResponse(list);
  }

  public async getItems(
    id: string,
    query: GetListItemsQuery,
    viewerId?: string,
  ) {
    await this.getById(id, viewerId);

    const { items, total } = await this.repository.getItems(
      id,
      query.page,
      query.limit,
    );

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  public async create(userId: string, data: SaveUserListDto) {
    if ((await this.repository.countByUser(userId)) >= LISTS_PER_USER_MAX) {
      throw new BadRequestException(
        `You can have at most ${LISTS_PER_USER_MAX} lists`,
      );
    }

    return toResponse(await this.repository.create(userId, data));
  }

  public async update(id: string, userId: string, data: SaveUserListDto) {
    try {
      return toResponse(await this.repository.update(id, userId, data));
    } catch (e) {
      if (isRecordNotFound(e)) throw new NotFoundException('List not found');
      throw e;
    }
  }

  public async delete(id: string, userId: string) {
    const { count } = await this.reportEvents.whileDeleting(
      { targetType: 'LIST', targetId: id },
      () => this.repository.delete(id, userId),
    );
    if (count === 0) throw new NotFoundException('List not found');
  }

  public async addItem(id: string, userId: string, mediaId: string) {
    const list = await this.getOwned(id, userId);

    if (!(await this.repository.findVisibleMedia(mediaId))) {
      throw new NotFoundException('Media not found');
    }

    if (
      list._count.items >= LIST_ITEMS_MAX &&
      !(await this.repository.hasItem(id, mediaId))
    ) {
      throw new BadRequestException(
        `A list can hold at most ${LIST_ITEMS_MAX} titles`,
      );
    }

    try {
      await this.repository.addItem(id, mediaId);
    } catch (e) {
      // * mediaId points to a media that doesn't exist
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('Media not found');
      }
      throw e;
    }
  }

  public async removeItem(id: string, userId: string, mediaId: string) {
    await this.getOwned(id, userId);
    await this.repository.removeItem(id, mediaId);
  }

  // * someone else's list is reported as missing, so private ones can't be probed
  private async getOwned(id: string, userId: string) {
    const list = await this.repository.findOwned(id, userId);
    if (!list) throw new NotFoundException('List not found');

    return list;
  }

  private async getPage(
    where: Prisma.UserListWhereInput,
    query: GetUserListsQuery,
    viewerId?: string,
  ) {
    const { items, total } = await this.repository.getPage(
      where,
      query.page,
      query.limit,
      viewerId,
    );

    return this.toPage(items, total, query);
  }

  private toPage(
    items: UserListRecord[],
    total: number,
    { page, limit }: GetUserListsQuery,
  ) {
    return {
      items: items.map(toResponse),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
