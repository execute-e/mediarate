import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MEDIA_PROVIDERS_KEY, MediaProvider } from '../types/media.types';
import { MediaType } from '@/generated/prisma/enums';
import { SuggestMediaDto } from '../dto/request/suggest-media.dto';
import { MediaRepository } from '../media.repository';
import { isUniqueViolation } from '@/shared/utils/prisma-errors';
import { GetMediaListQuery } from '../dto/request/get-media-list.dto';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import {
  MEDIA_CACHE_VERSION_KEY,
  MEDIA_LIST_CACHE_PREFIX,
  MEDIA_LIST_CACHE_TTL_SECONDS,
  RANDOM_TOP_CACHE_KEY,
  RANDOM_TOP_COUNT,
  RANDOM_TOP_POOL_SIZE,
} from '../const/media.const';
import { MediaDetailsDto } from '../dto/response/media-details-response.dto';
import { emptyMediaDetails } from '../lib/media-details';
import { pickRandom } from '../lib/pick-random';
import { contentBlockedException } from '@/shared/exceptions/moderation.exceptions';

@Injectable()
export class MediaService {
  private readonly providers: Map<MediaType, MediaProvider>;

  public constructor(
    @Inject(MEDIA_PROVIDERS_KEY) providers: MediaProvider[],
    private readonly mediaRepository: MediaRepository,
    private readonly cache: RedisCacheService,
  ) {
    this.providers = new Map(providers.map((p) => [p.type, p]));
  }

  private getProvider(type: MediaType) {
    const provider = this.providers.get(type);
    if (!provider) {
      throw new BadRequestException(`Media type ${type} is not supported yet`);
    }

    return provider;
  }

  private mediaExistsException(mediaId?: string) {
    return new ConflictException({
      message: 'This media already exists!',
      mediaId,
      statusCode: HttpStatus.CONFLICT,
      error: 'Conflict',
    });
  }

  private mediaBlockedException() {
    return contentBlockedException(
      "This title was blocked by moderators and can't be added again",
    );
  }

  private async cached<T>(key: string, loader: () => Promise<T>) {
    const version = await this.cache.getVersion(MEDIA_CACHE_VERSION_KEY);

    return this.cache.getOrSet(
      `${key}:${version}`,
      MEDIA_LIST_CACHE_TTL_SECONDS,
      loader,
    );
  }

  public async getById(id: string) {
    const media = await this.mediaRepository.findById(id);
    if (!media) throw new NotFoundException('Media not found');

    return media;
  }

  // * media added before details existed gets them on its first view
  public async getDetails(id: string): Promise<MediaDetailsDto> {
    const media = await this.mediaRepository.findDetails(id);
    if (!media) throw new NotFoundException('Media not found');
    if (media.details) return media.details as unknown as MediaDetailsDto;

    const { details } = await this.getProvider(media.type).getById(
      media.externalId,
    );
    if (!details) return emptyMediaDetails();

    await this.mediaRepository.saveDetails(id, details);
    return details;
  }

  // * the pool is cached, the pick is not: every visit gets its own posters
  public async getRandomTop() {
    const pool = await this.cached(RANDOM_TOP_CACHE_KEY, () =>
      this.mediaRepository.findTopWithPoster(RANDOM_TOP_POOL_SIZE),
    );

    return pickRandom(pool, RANDOM_TOP_COUNT);
  }

  public searchByTitle(title: string) {
    return this.mediaRepository.findByTitle(title);
  }

  public searchMissingMedia(type: MediaType, searchQuery: string) {
    const provider = this.getProvider(type);

    return provider.search(searchQuery);
  }

  public async suggestMedia(userId: string, dto: SuggestMediaDto) {
    const provider = this.getProvider(dto.type);
    const existingMedia = await this.mediaRepository.findMediaByExternalId(dto);

    if (existingMedia?.hiddenAt) throw this.mediaBlockedException();
    if (existingMedia) throw this.mediaExistsException(existingMedia.id);

    const mediaExternalData = await provider.getById(dto.externalId);

    try {
      return await this.mediaRepository.createMedia({
        ...mediaExternalData,
        suggestedBy: { connect: { id: userId } },
      });
    } catch (e) {
      // * someone added the same media between our check and create
      if (isUniqueViolation(e)) {
        const media = await this.mediaRepository.findMediaByExternalId(dto);
        if (media?.hiddenAt) throw this.mediaBlockedException();
        throw this.mediaExistsException(media?.id);
      }
      throw e;
    }
  }

  public async getList(query: GetMediaListQuery) {
    // * a typed search is different almost every time, caching it would only
    // * fill redis with keys nobody asks for again
    if (query.search) return this.loadList(query);

    return this.cached(this.getListCacheKey(query), () => this.loadList(query));
  }

  // * a fixed field order: the same query always gives the same key
  private getListCacheKey(query: GetMediaListQuery) {
    const { type, sort, page, limit, yearFrom, yearTo, minRating } = query;

    return `${MEDIA_LIST_CACHE_PREFIX}${JSON.stringify([
      type,
      sort,
      page,
      limit,
      yearFrom,
      yearTo,
      minRating,
    ])}`;
  }

  private async loadList(query: GetMediaListQuery) {
    const { items, total } = await this.mediaRepository.getList(query);

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }
}
