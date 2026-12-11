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

// * "rating" uses the bayesian rankScore (see the media_rank_score sql function),
// * unrated media (rankScore NULL) fall back to the TMDB rating
const BY_RANK_SCORE = [
  { rankScore: { sort: 'desc', nulls: 'last' } },
  { externalRating: { sort: 'desc', nulls: 'last' } },
] as const satisfies Prisma.MediaOrderByWithRelationInput[];

export const MEDIA_SORT_ORDER_BY = {
  rating: BY_RANK_SCORE,
  externalRating: [{ externalRating: { sort: 'desc', nulls: 'last' } }],
  newest: [{ createdAt: 'desc' }],
  releaseDate: [{ releaseDate: { sort: 'desc', nulls: 'last' } }],
} as const satisfies Record<MediaSort, Prisma.MediaOrderByWithRelationInput[]>;

// * lists are the same for everyone and only change when somebody rates or a
// * title is added, so a minute of staleness is fine and the home page (three
// * shelves plus the hero) stops hitting the database on every visit
export const MEDIA_LIST_CACHE_TTL_SECONDS = 60;
// * bumped by moderation: a hidden title must disappear right away
export const MEDIA_CACHE_VERSION_KEY = 'media:cache-version';
export const MEDIA_LIST_CACHE_PREFIX = 'media:list:v1:';

// * the home page shows a few random posters out of the best rated titles
export const RANDOM_TOP_POOL_SIZE = 100;
export const RANDOM_TOP_COUNT = 3;
export const RANDOM_TOP_CACHE_KEY = 'media:random-top:v1';

export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = new Date().getFullYear() + 10;

export const MEDIA_RATING_MIN = 1;
export const MEDIA_RATING_MAX = 10;
