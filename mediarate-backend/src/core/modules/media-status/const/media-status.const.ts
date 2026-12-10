import { Prisma } from '@/generated/prisma/client';

export const MEDIA_STATUS_SELECT = {
  id: true,
  status: true,
  mediaId: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.MediaStatusSelect;

export const MEDIA_STATUS_WITH_MEDIA_SELECT = {
  ...MEDIA_STATUS_SELECT,
  media: { select: { id: true, title: true, imageUrl: true, type: true } },
} as const satisfies Prisma.MediaStatusSelect;
