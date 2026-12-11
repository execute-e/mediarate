import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Injectable } from '@nestjs/common';
import { SuggestMediaDto } from './dto/request/suggest-media.dto';
import { Prisma } from '@/generated/prisma/client';
import { MEDIA_PUBLIC_SELECT, MEDIA_SORT_ORDER_BY } from './const/media.const';
import { GetMediaListQuery } from './dto/request/get-media-list.dto';
import { ExternalMediaWithDetails } from './types/media.types';
import { MediaDetailsDto } from './dto/response/media-details-response.dto';
import { VISIBLE_MEDIA } from '@/shared/lib/visibility';

type ExternalMediaData = Pick<
  ExternalMediaWithDetails,
  | 'title'
  | 'description'
  | 'imageUrl'
  | 'releaseDate'
  | 'externalRating'
  | 'details'
>;

// * Prisma's json type wants an index signature, which a class doesn't have
const toJson = (details?: MediaDetailsDto) =>
  details as Prisma.InputJsonObject | undefined;

@Injectable()
export class MediaRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public findByTitle(title: string) {
    return this.prisma.media.findMany({
      where: {
        ...VISIBLE_MEDIA,
        title: { contains: title, mode: 'insensitive' },
      },
      select: MEDIA_PUBLIC_SELECT,
      orderBy: [...MEDIA_SORT_ORDER_BY.rating, { id: 'asc' }],
      take: 10,
    });
  }

  // * every type competes together; entries without a poster are useless here
  public findTopWithPoster(limit: number) {
    return this.prisma.media.findMany({
      where: { ...VISIBLE_MEDIA, imageUrl: { not: null } },
      select: MEDIA_PUBLIC_SELECT,
      orderBy: [...MEDIA_SORT_ORDER_BY.rating, { id: 'asc' }],
      take: limit,
    });
  }

  public findById(id: string) {
    return this.prisma.media.findUnique({
      where: { id, ...VISIBLE_MEDIA },
      select: MEDIA_PUBLIC_SELECT,
    });
  }

  // * hidden ones too: they must not be added a second time
  public findMediaByExternalId(dto: SuggestMediaDto) {
    const { externalId, platform, type } = dto;

    return this.prisma.media.findUnique({
      where: {
        platform_type_externalId: { externalId, platform, type },
      },
    });
  }

  public findDetails(id: string) {
    return this.prisma.media.findUnique({
      where: { id, ...VISIBLE_MEDIA },
      select: { type: true, externalId: true, details: true },
    });
  }

  public saveDetails(id: string, details: MediaDetailsDto) {
    return this.prisma.media.update({
      where: { id },
      data: { details: toJson(details) },
      select: { id: true },
    });
  }

  public createMedia({
    details,
    ...data
  }: Omit<Prisma.MediaCreateInput, 'details'> & { details?: MediaDetailsDto }) {
    return this.prisma.media.create({
      data: { ...data, details: toJson(details) },
      select: MEDIA_PUBLIC_SELECT,
    });
  }

  // * the oldest first, so nothing waits longer than the others
  public findStale(syncedBefore: Date, limit: number) {
    return this.prisma.media.findMany({
      where: { syncedAt: { lt: syncedBefore } },
      select: {
        id: true,
        type: true,
        externalId: true,
        title: true,
        ratingCount: true,
      },
      orderBy: [{ syncedAt: 'asc' }, { id: 'asc' }],
      take: limit,
    });
  }

  public updateExternalData(id: string, data: ExternalMediaData) {
    const {
      title,
      description,
      imageUrl,
      releaseDate,
      externalRating,
      details,
    } = data;

    return this.prisma.media.update({
      where: { id },
      data: {
        title,
        description,
        imageUrl,
        releaseDate,
        externalRating,
        details: toJson(details),
        syncedAt: new Date(),
      },
      select: { id: true },
    });
  }

  // * reviews are deleted with it (ON DELETE CASCADE)
  public deleteById(id: string) {
    return this.prisma.media.delete({ where: { id }, select: { id: true } });
  }

  public async getList(query: GetMediaListQuery) {
    const { type, sort, search, page, limit, yearFrom, yearTo, minRating } =
      query;

    const hasYearFilter = yearFrom !== undefined || yearTo !== undefined;

    const where: Prisma.MediaWhereInput = {
      ...VISIBLE_MEDIA,
      type,
      ...(search && { title: { contains: search, mode: 'insensitive' } }),
      ...(hasYearFilter && {
        releaseDate: {
          ...(yearFrom !== undefined && {
            gte: new Date(Date.UTC(yearFrom, 0, 1)),
          }),
          ...(yearTo !== undefined && {
            lt: new Date(Date.UTC(yearTo + 1, 0, 1)),
          }),
        },
      }),
      ...(minRating !== undefined && { averageRating: { gte: minRating } }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        where,
        select: MEDIA_PUBLIC_SELECT,
        orderBy: [...MEDIA_SORT_ORDER_BY[sort], { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.media.count({ where }),
    ]);

    return { items, total };
  }
}
