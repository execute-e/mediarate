import { Prisma } from '@/generated/prisma/client';
import { REACTION_COUNT_SELECT, reactionSelect } from '@/shared/lib/reactions';
import { VISIBLE_MEDIA } from '@/shared/lib/visibility';

export const LIST_NAME_MAX_LENGTH = 100;
export const LIST_DESCRIPTION_MAX_LENGTH = 500;
export const LISTS_PER_USER_MAX = 100;
export const LIST_ITEMS_MAX = 500;
// * how many posters a list card shows
export const LIST_PREVIEW_SIZE = 4;

// * viewerId decides likedByMe and favoritedByMe
export function userListSelect(viewerId?: string) {
  return {
    id: true,
    name: true,
    description: true,
    isPublic: true,
    createdAt: true,
    updatedAt: true,
    user: { select: { username: true, displayName: true, avatarUrl: true } },
    items: {
      where: { media: { ...VISIBLE_MEDIA, imageUrl: { not: null } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: LIST_PREVIEW_SIZE,
      select: { media: { select: { imageUrl: true } } },
    },
    ...reactionSelect(viewerId),
    _count: {
      select: {
        items: { where: { media: VISIBLE_MEDIA } },
        ...REACTION_COUNT_SELECT,
      },
    },
  } as const satisfies Prisma.UserListSelect;
}

export const USER_LIST_ITEM_SELECT = {
  id: true,
  createdAt: true,
  media: { select: { id: true, title: true, imageUrl: true, type: true } },
} as const satisfies Prisma.UserListItemSelect;
