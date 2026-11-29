import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Injectable } from '@nestjs/common';
import { SuggestMediaDto } from './dto/request/suggest-media.dto';
import { Prisma } from '@/generated/prisma/client';
import { MEDIA_PUBLIC_SELECT, MEDIA_SORT_ORDER_BY } from './const/media.const';
import { GetMediaListQuery } from './dto/request/get-media-list.dto';

@Injectable()
export class MediaRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public findByTitle(title: string) {
    return this.prisma.media.findMany({
      where: {
        title: { contains: title, mode: 'insensitive' },
      },
      select: MEDIA_PUBLIC_SELECT,
      orderBy: { averageRating: { sort: 'desc', nulls: 'last' } },
      take: 10,
    });
  }

  public findById(id: string) {
    return this.prisma.media.findUnique({
      where: { id },
      select: MEDIA_PUBLIC_SELECT,
    });
  }

  public findMediaByExternalId(dto: SuggestMediaDto) {
    const { externalId, platform, type } = dto;

    return this.prisma.media.findUnique({
      where: {
        platform_type_externalId: { externalId, platform, type },
      },
    });
  }

  public createMedia(dto: Prisma.MediaCreateInput) {
    return this.prisma.media.create({
      data: dto,
      select: MEDIA_PUBLIC_SELECT,
    });
  }

  public async getList(query: GetMediaListQuery) {
    const { type, sort, search, page, limit, yearFrom, yearTo, minRating } =
      query;

    const hasYearFilter = yearFrom !== undefined || yearTo !== undefined;

    const where: Prisma.MediaWhereInput = {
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
        orderBy: [MEDIA_SORT_ORDER_BY[sort], { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.media.count({ where }),
    ]);

    return { items, total };
  }
}
