import { BadGatewayException, NotFoundException } from '@nestjs/common';
import { MediaRepository } from '../media.repository';
import { MediaProvider } from '../types/media.types';
import { ExternalMediaResponseDto } from '../dto/response/external-media-response.dto';
import {
  MEDIA_SYNC_BATCH_SIZE,
  MEDIA_SYNC_MAX_AGE_MS,
} from '../const/media-sync.const';
import { MediaSyncService } from './media-sync.service';

const NOW = new Date('2026-12-06T12:00:00Z');

function staleMedia(id: string, type: 'MOVIE' | 'TV' = 'MOVIE') {
  return { id, type, externalId: `ext-${id}`, title: id, ratingCount: 2 };
}

function tmdbData(title: string): ExternalMediaResponseDto {
  return {
    externalId: 'ext',
    type: 'MOVIE',
    platform: 'TMDB',
    title,
    description: 'new description',
    imageUrl: 'https://image.tmdb.org/t/p/w500/new.jpg',
    releaseDate: new Date('2010-07-16'),
    externalRating: 8.4,
  };
}

function setup(stale: ReturnType<typeof staleMedia>[]) {
  const repository = {
    findStale: jest.fn().mockResolvedValue(stale),
    updateExternalData: jest.fn().mockResolvedValue({}),
    deleteById: jest.fn().mockResolvedValue({}),
  };
  const movies = { type: 'MOVIE', search: jest.fn(), getById: jest.fn() };
  const tv = { type: 'TV', search: jest.fn(), getById: jest.fn() };

  const service = new MediaSyncService(
    [movies, tv] as MediaProvider[],
    repository as unknown as MediaRepository,
  );

  return { service, repository, movies, tv };
}

describe('MediaSyncService', () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }));
  afterEach(() => jest.useRealTimers());

  it('asks for the oldest media fetched more than 5 months ago', async () => {
    const { service, repository } = setup([]);

    await service.syncStale();

    expect(repository.findStale).toHaveBeenCalledWith(
      new Date(NOW.getTime() - MEDIA_SYNC_MAX_AGE_MS),
      MEDIA_SYNC_BATCH_SIZE,
    );
  });

  it('saves fresh data from the provider of the media type', async () => {
    const { service, repository, movies, tv } = setup([
      staleMedia('m1', 'MOVIE'),
      staleMedia('t1', 'TV'),
    ]);
    movies.getById.mockResolvedValue(tmdbData('Inception'));
    tv.getById.mockResolvedValue(tmdbData('Dark'));

    const result = await service.syncStale();

    expect(movies.getById).toHaveBeenCalledWith('ext-m1');
    expect(tv.getById).toHaveBeenCalledWith('ext-t1');
    expect(repository.updateExternalData).toHaveBeenCalledWith(
      'm1',
      tmdbData('Inception'),
    );
    expect(repository.updateExternalData).toHaveBeenCalledWith(
      't1',
      tmdbData('Dark'),
    );
    expect(result).toEqual({ updated: 2, deleted: 0, failed: 0 });
  });

  it('deletes media that TMDB no longer has', async () => {
    const { service, repository, movies } = setup([staleMedia('m1')]);
    movies.getById.mockRejectedValue(new NotFoundException());

    const result = await service.syncStale();

    expect(repository.deleteById).toHaveBeenCalledWith('m1');
    expect(repository.updateExternalData).not.toHaveBeenCalled();
    expect(result).toEqual({ updated: 0, deleted: 1, failed: 0 });
  });

  it('keeps media when TMDB is down and goes on with the rest', async () => {
    const { service, repository, movies } = setup([
      staleMedia('m1'),
      staleMedia('m2'),
    ]);
    movies.getById
      .mockRejectedValueOnce(new BadGatewayException())
      .mockResolvedValueOnce(tmdbData('Inception'));

    const result = await service.syncStale();

    expect(repository.deleteById).not.toHaveBeenCalled();
    expect(repository.updateExternalData).toHaveBeenCalledTimes(1);
    expect(repository.updateExternalData).toHaveBeenCalledWith(
      'm2',
      tmdbData('Inception'),
    );
    expect(result).toEqual({ updated: 1, deleted: 0, failed: 1 });
  });

  it('goes on when saving one media fails', async () => {
    const { service, repository, movies } = setup([
      staleMedia('m1'),
      staleMedia('m2'),
    ]);
    movies.getById.mockResolvedValue(tmdbData('Inception'));
    repository.updateExternalData.mockRejectedValueOnce(new Error('db error'));

    const result = await service.syncStale();

    expect(repository.updateExternalData).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ updated: 1, deleted: 0, failed: 1 });
  });
});
