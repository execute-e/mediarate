import { BadRequestException, Injectable } from '@nestjs/common';
import { MediaProvider } from '../types/media.types';
import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { AnilistClient } from '../clients/anilist/anilist.client';
import {
  AnilistManga,
  AnilistMediaData,
  AnilistSearchData,
} from '../clients/anilist/anilist.types';
import {
  GET_MANGA_QUERY,
  SEARCH_MANGA_QUERY,
} from '../clients/anilist/anilist.queries';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import {
  ANILIST_SEARCH_CACHE_PREFIX,
  ANILIST_SEARCH_CACHE_TTL_SECONDS,
  ANILIST_SCORE_DIVIDER,
  ANILIST_SEARCH_PER_PAGE,
} from '../clients/anilist/anilist.const';

@Injectable()
export class AnilistMangaProvider implements MediaProvider {
  readonly type = MediaType.MANGA;
  readonly platform = MediaPlatform.ANILIST;

  public constructor(
    private readonly anilistClient: AnilistClient,
    private readonly cache: RedisCacheService,
  ) {}

  private normalizeData(data: AnilistManga): ExternalMediaResponseDto {
    return {
      externalId: String(data.id),
      platform: this.platform,
      type: this.type,
      title: data.title.english ?? data.title.romaji ?? String(data.id),
      description: this.cleanDescription(data.description),
      imageUrl: data.coverImage?.large ?? null,
      releaseDate: this.toDate(data.startDate),
      externalRating:
        data.averageScore === null
          ? null
          : data.averageScore / ANILIST_SCORE_DIVIDER,
    };
  }

  // * descriptions come with <br> and <i> even without asHtml
  private cleanDescription(value: string | null) {
    const text = value
      ?.replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return text || null;
  }

  // * AniList often knows only the year, or the year and the month
  private toDate(date: AnilistManga['startDate']) {
    if (!date?.year) return null;

    return new Date(Date.UTC(date.year, (date.month ?? 1) - 1, date.day ?? 1));
  }

  public async search(query: string): Promise<ExternalMediaResponseDto[]> {
    const key = `${ANILIST_SEARCH_CACHE_PREFIX}${query.trim().toLowerCase()}`;

    const cached = await this.cache.get<ExternalMediaResponseDto[]>(key);
    // * json has no dates, releaseDate comes back as a string
    if (cached) {
      return cached.map((m) => ({
        ...m,
        releaseDate: m.releaseDate ? new Date(m.releaseDate) : null,
      }));
    }

    const data = await this.anilistClient.query<AnilistSearchData>(
      SEARCH_MANGA_QUERY,
      { search: query, perPage: ANILIST_SEARCH_PER_PAGE },
    );
    const result = data.Page.media.map((m) => this.normalizeData(m));

    await this.cache.set(key, result, ANILIST_SEARCH_CACHE_TTL_SECONDS);
    return result;
  }

  public async getById(id: string): Promise<ExternalMediaResponseDto> {
    // * AniList ids are Int, a non-number would be a graphql validation error
    if (!/^\d+$/.test(id)) throw new BadRequestException('Invalid manga id');

    const data = await this.anilistClient.query<AnilistMediaData>(
      GET_MANGA_QUERY,
      { id: Number(id) },
    );

    return this.normalizeData(data.Media);
  }
}
