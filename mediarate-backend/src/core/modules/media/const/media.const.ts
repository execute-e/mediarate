import { Prisma } from '@/generated/prisma/client';

export const MEDIA_PUBLIC_SELECT = {
  id: true,
  title: true,
  description: true,
  imageUrl: true,
  releaseDate: true,
  type: true,
  platform: true,
  externalId: true,
  externalRating: true,
  averageRating: true,
  ratingCount: true,
} as const satisfies Prisma.MediaSelect;

export const MEDIA_SORT = [
  'rating',
  'externalRating',
  'newest',
  'releaseDate',
] as const;

export type MediaSort = (typeof MEDIA_SORT)[number];

export const DEFAULT_MEDIA_SORT: MediaSort = 'rating';

export const MEDIA_SORT_ORDER_BY = {
  rating: { averageRating: { sort: 'desc', nulls: 'last' } },
  externalRating: { externalRating: { sort: 'desc', nulls: 'last' } },
  newest: { createdAt: 'desc' },
  releaseDate: { releaseDate: { sort: 'desc', nulls: 'last' } },
} as const satisfies Record<MediaSort, Prisma.MediaOrderByWithRelationInput>;

export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = new Date().getFullYear() + 10;

export const MEDIA_RATING_MIN = 1;
export const MEDIA_RATING_MAX = 10;
