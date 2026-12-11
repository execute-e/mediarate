import { ACTIVE_USER } from './visibility';

// * likes and favorites work the same way on reviews and lists
export type ReactionKind = 'like' | 'favorite';

const BY_ACTIVE_USERS = { where: { user: ACTIVE_USER } } as const;

// * for _count: likes and favorites of banned users don't show
export const REACTION_COUNT_SELECT = {
  likes: BY_ACTIVE_USERS,
  favorites: BY_ACTIVE_USERS,
} as const;

// * to be spread into a select. a guest matches no rows, so gets false everywhere
export function reactionSelect(viewerId = '') {
  const mine = { where: { userId: viewerId }, select: { userId: true } };
  return { likes: mine, favorites: mine } as const;
}

interface ReactionRecord {
  _count: { likes: number; favorites: number };
  likes: unknown[];
  favorites: unknown[];
}

export function withReactionFields<T extends ReactionRecord>({
  _count,
  likes,
  favorites,
  ...record
}: T) {
  return {
    ...record,
    likeCount: _count.likes,
    favoriteCount: _count.favorites,
    likedByMe: likes.length > 0,
    favoritedByMe: favorites.length > 0,
  };
}
