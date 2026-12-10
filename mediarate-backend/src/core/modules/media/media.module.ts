import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MediaController } from './controllers/media.controller';
import { TmdbMovieProvider } from './providers/tmdb-movie.provider';
import { TmdbTvProvider } from './providers/tmdb-tv.provider';
import { AnilistMangaProvider } from './providers/anilist-manga.provider';
import { AnilistLightNovelProvider } from './providers/anilist-light-novel.provider';
import { AnilistClient } from './clients/anilist/anilist.client';
import { MEDIA_PROVIDERS_KEY, MediaProvider } from './types/media.types';
import { MediaService } from './services/media.service';
import { TmdbClient } from './clients/tmdb/tmdb.client';
import { MediaRepository } from './media.repository';
import { MediaSyncService } from './services/media-sync.service';
import { MediaSyncProcessor } from './media-sync.processor';
import { MediaSyncScheduler } from './media-sync.scheduler';
import {
  MEDIA_SYNC_JOB_OPTIONS,
  MEDIA_SYNC_QUEUE,
} from './const/media-sync.const';

const MEDIA_PROVIDER_CLASSES = [
  TmdbMovieProvider,
  TmdbTvProvider,
  AnilistMangaProvider,
  AnilistLightNovelProvider,
];

@Module({
  imports: [
    BullModule.registerQueue({
      name: MEDIA_SYNC_QUEUE,
      defaultJobOptions: MEDIA_SYNC_JOB_OPTIONS,
    }),
  ],
  controllers: [MediaController],
  providers: [
    ...MEDIA_PROVIDER_CLASSES,
    TmdbClient,
    AnilistClient,
    {
      provide: MEDIA_PROVIDERS_KEY,
      useFactory: (...p: MediaProvider[]) => p,
      inject: MEDIA_PROVIDER_CLASSES,
    },
    MediaService,
    MediaRepository,
    MediaSyncService,
    MediaSyncProcessor,
    MediaSyncScheduler,
  ],
})
export class MediaModule {}
