import { Prisma } from '@/generated/prisma/client';

// * every public read goes through one of these: what moderators have hidden,
// * and everything a banned user wrote, must not show up anywhere

export const ACTIVE_USER = {
  bannedAt: null,
} as const satisfies Prisma.UserWhereInput;

export const VISIBLE_MEDIA = {
  hiddenAt: null,
} as const satisfies Prisma.MediaWhereInput;

// * a review of a hidden title goes with it: it would show the title otherwise.
// * media suggested by a banned user stays visible
export const VISIBLE_REVIEW = {
  hiddenAt: null,
  authorBanned: false,
  media: VISIBLE_MEDIA,
} as const satisfies Prisma.ReviewWhereInput;

export const VISIBLE_LIST = {
  hiddenAt: null,
  user: ACTIVE_USER,
} as const satisfies Prisma.UserListWhereInput;
