import { BadRequestException, Injectable } from '@nestjs/common';
import { MediaProvider } from '../types/media.types';
import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import { OpenLibraryClient } from '../clients/open-library/open-library.client';
import {
  OpenLibrarySearchDoc,
  OpenLibraryWork,
} from '../clients/open-library/open-library.types';
import {
  OPEN_LIBRARY_COVERS_URL,
  OPEN_LIBRARY_RATING_MULTIPLIER,
  OPEN_LIBRARY_SEARCH_CACHE_PREFIX,
  OPEN_LIBRARY_SEARCH_CACHE_TTL_SECONDS,
} from '../clients/open-library/open-library.const';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';

// * "/works/OL893414W" -> "893414": our externalId is numeric only
const WORK_KEY_REGEX = /^\/works\/OL(\d+)W$/;

@Injectable()
export class OpenLibraryBookProvider implements MediaProvider {
  readonly type = MediaType.BOOK;
  readonly platform = MediaPlatform.OPEN_LIBRARY;

  public constructor(
    private readonly client: OpenLibraryClient,
    private readonly cache: RedisCacheService,
  ) {}

  private coverUrl(coverId?: number) {
    return coverId ? `${OPEN_LIBRARY_COVERS_URL}/b/id/${coverId}-L.jpg` : null;
  }

  private yearToDate(year?: number) {
    return year ? new Date(Date.UTC(year, 0, 1)) : null;
  }

  private toRating(average?: number | null) {
    return average ? average * OPEN_LIBRARY_RATING_MULTIPLIER : null;
  }

  private fromSearchDoc(doc: OpenLibrarySearchDoc) {
    const id = WORK_KEY_REGEX.exec(doc.key)?.[1];
    if (!id) return null;

    return {
      externalId: id,
      platform: this.platform,
      type: this.type,
      title: doc.title,
      // * the search index has no descriptions, they are loaded on getById
      description: null,
      imageUrl: this.coverUrl(doc.cover_i),
      releaseDate: this.yearToDate(doc.first_publish_year),
      externalRating: this.toRating(doc.ratings_average),
    } satisfies ExternalMediaResponseDto;
  }

  private cleanDescription(value: OpenLibraryWork['description']) {
    const text = (typeof value === 'string' ? value : value?.value)
      ?.replace(/\r\n?/g, '\n')
      // * descriptions often end with "----- Source: ..." or a list of links
      .split(/\n-{3,}/)[0]
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return text || null;
  }

  // * "March 1965", "1965" or "1965-08-01"
  private parseDate(value?: string) {
    const year = /\d{4}/.exec(value ?? '')?.[0];
    return year ? this.yearToDate(Number(year)) : null;
  }

  public async search(query: string): Promise<ExternalMediaResponseDto[]> {
    const key = `${OPEN_LIBRARY_SEARCH_CACHE_PREFIX}${query.trim().toLowerCase()}`;

    const cached = await this.cache.get<ExternalMediaResponseDto[]>(key);
    // * json has no dates, releaseDate comes back as a string
    if (cached) {
      return cached.map((m) => ({
        ...m,
        releaseDate: m.releaseDate ? new Date(m.releaseDate) : null,
      }));
    }

    const { docs } = await this.client.search(query);
    const result = docs
      .map((d) => this.fromSearchDoc(d))
      .filter((m) => m !== null);

    await this.cache.set(key, result, OPEN_LIBRARY_SEARCH_CACHE_TTL_SECONDS);
    return result;
  }

  public async getById(id: string): Promise<ExternalMediaResponseDto> {
    if (!/^\d+$/.test(id)) throw new BadRequestException('Invalid book id');

    const work = await this.client.getWork(id);
    // * ratings are optional, a failure there must not block adding the book
    const ratings = await this.client.getRatings(work.key).catch(() => null);

    return {
      // * keep the id the book was requested by, not the redirect target's
      externalId: id,
      platform: this.platform,
      type: this.type,
      title: work.title ?? `OL${id}W`,
      description: this.cleanDescription(work.description),
      imageUrl: this.coverUrl(work.covers?.find((c) => c > 0)),
      releaseDate: this.parseDate(work.first_publish_date),
      externalRating: this.toRating(ratings?.summary.average),
    };
  }
}
