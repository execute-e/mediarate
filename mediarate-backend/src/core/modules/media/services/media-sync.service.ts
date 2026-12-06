import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { MediaType } from '@/generated/prisma/enums';
import { MEDIA_PROVIDERS_KEY, MediaProvider } from '../types/media.types';
import { MediaRepository } from '../media.repository';
import {
  MEDIA_SYNC_BATCH_SIZE,
  MEDIA_SYNC_MAX_AGE_MS,
} from '../const/media-sync.const';

type StaleMedia = Awaited<ReturnType<MediaRepository['findStale']>>[number];

export type MediaSyncResult = Record<'updated' | 'deleted' | 'failed', number>;

// * TMDB data may be kept for up to 6 months, so it is fetched again before that.
// * media that TMDB no longer has is deleted, together with its reviews
@Injectable()
export class MediaSyncService {
  private readonly logger = new Logger(MediaSyncService.name);
  private readonly providers: Map<MediaType, MediaProvider>;

  public constructor(
    @Inject(MEDIA_PROVIDERS_KEY) providers: MediaProvider[],
    private readonly mediaRepository: MediaRepository,
  ) {
    this.providers = new Map(providers.map((p) => [p.type, p]));
  }

  public async syncStale(): Promise<MediaSyncResult> {
    const syncedBefore = new Date(Date.now() - MEDIA_SYNC_MAX_AGE_MS);
    const staleMedia = await this.mediaRepository.findStale(
      syncedBefore,
      MEDIA_SYNC_BATCH_SIZE,
    );

    const result: MediaSyncResult = { updated: 0, deleted: 0, failed: 0 };
    let lastError: string | undefined;

    // * one at a time: a failure skips only that media, it is retried on the next run
    for (const media of staleMedia) {
      try {
        result[await this.syncOne(media)]++;
      } catch (e) {
        result.failed++;
        lastError = e instanceof Error ? e.message : String(e);
      }
    }

    if (staleMedia.length > 0) {
      this.logger.log(
        `TMDB sync: ${result.updated} updated, ${result.deleted} deleted, ${result.failed} failed` +
          (lastError ? ` (last error: ${lastError})` : ''),
      );
    }

    return result;
  }

  private async syncOne(media: StaleMedia): Promise<'updated' | 'deleted'> {
    const provider = this.providers.get(media.type);
    if (!provider) throw new Error(`no provider for ${media.type}`);

    let data: Awaited<ReturnType<MediaProvider['getById']>>;
    try {
      data = await provider.getById(media.externalId);
    } catch (e) {
      // * TmdbClient turns only TMDB's 404 into NotFoundException, outages are BadGateway
      if (!(e instanceof NotFoundException)) throw e;

      await this.mediaRepository.deleteById(media.id);
      this.logger.warn(
        `"${media.title}" (${media.type} ${media.externalId}) is no longer on TMDB, ` +
          `deleted it with ${media.ratingCount} reviews`,
      );
      return 'deleted';
    }

    await this.mediaRepository.updateExternalData(media.id, data);
    return 'updated';
  }
}
