import { Module } from '@nestjs/common';
import { MediaController } from './controllers/media.controller';
import { TmdbMovieProvider } from './providers/tmdb-movie.provider';
import { TmdbTvProvider } from './providers/tmdb-tv.provider';
import { MEDIA_PROVIDERS_KEY, MediaProvider } from './types/media.types';
import { MediaService } from './services/media.service';
import { TmdbClient } from './clients/tmdb/tmdb.client';
import { MediaRepository } from './media.repository';

const MEDIA_PROVIDER_CLASSES = [TmdbMovieProvider, TmdbTvProvider];

@Module({
  controllers: [MediaController],
  providers: [
    ...MEDIA_PROVIDER_CLASSES,
    TmdbClient,
    {
      provide: MEDIA_PROVIDERS_KEY,
      useFactory: (...p: MediaProvider[]) => p,
      inject: MEDIA_PROVIDER_CLASSES,
    },
    MediaService,
    MediaRepository,
  ],
})
export class MediaModule {}
