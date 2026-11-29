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

@Injectable()
export class MediaService {
  private readonly providers: Map<MediaType, MediaProvider>;

  public constructor(
    @Inject(MEDIA_PROVIDERS_KEY) providers: MediaProvider[],
    private readonly mediaRepository: MediaRepository,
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

  public async getById(id: string) {
    const media = await this.mediaRepository.findById(id);
    if (!media) throw new NotFoundException('Media not found');

    return media;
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
        throw this.mediaExistsException(media?.id);
      }
      throw e;
    }
  }

  public async getList(query: GetMediaListQuery) {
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
