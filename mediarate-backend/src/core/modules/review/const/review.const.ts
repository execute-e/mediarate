import { Prisma } from '@/generated/prisma/client';
import { REACTION_COUNT_SELECT, reactionSelect } from '@/shared/lib/reactions';

export const REVIEW_RATING_MIN = 1;
export const REVIEW_RATING_MAX = 10;
export const REVIEW_TITLE_MAX_LENGTH = 120;
export const REVIEW_CONTENT_MAX_LENGTH = 5000;

// * viewerId decides likedByMe and favoritedByMe
export function reviewSelect(viewerId?: string) {
  return {
    id: true,
    rating: true,
    title: true,
    content: true,
    mediaId: true,
    createdAt: true,
    updatedAt: true,
    user: { select: { username: true, displayName: true, avatarUrl: true } },
    ...reactionSelect(viewerId),
    _count: { select: REACTION_COUNT_SELECT },
  } as const satisfies Prisma.ReviewSelect;
}

export function reviewWithMediaSelect(viewerId?: string) {
  return {
    ...reviewSelect(viewerId),
    media: { select: { id: true, title: true, imageUrl: true, type: true } },
  } as const satisfies Prisma.ReviewSelect;
}

export const LATEST_REVIEWS_DEFAULT_LIMIT = 6;
export const LATEST_REVIEWS_MAX_LIMIT = 20;
