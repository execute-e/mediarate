import { NotFoundException } from '@nestjs/common';
import { MediaProvider } from '../types/media.types';
import { MediaService } from './media.service';
import { MediaRepository } from '../media.repository';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import { GetMediaListQuery } from '../dto/request/get-media-list.dto';
import { MEDIA_LIST_CACHE_TTL_SECONDS } from '../const/media.const';

const query = (over: Partial<GetMediaListQuery> = {}): GetMediaListQuery => ({
  sort: 'rating',
  page: 1,
  limit: 12,
  ...over,
});

describe('MediaService.getList caching', () => {
  let repository: { getList: jest.Mock };
  let cache: { getOrSet: jest.Mock; getVersion: jest.Mock };
  let service: MediaService;

  beforeEach(() => {
    repository = {
      getList: jest.fn().mockResolvedValue({ items: [{ id: 'a' }], total: 25 }),
    };
    // * runs the loader, like a cache miss would
    cache = {
      getOrSet: jest.fn((_k, _ttl, loader: () => unknown) => loader()),
      getVersion: jest.fn().mockResolvedValue(0),
    };
    service = new MediaService(
      [],
      repository as unknown as MediaRepository,
      cache as unknown as RedisCacheService,
    );
  });

  it('builds the page info around the repository result', async () => {
    expect(await service.getList(query({ type: 'MOVIE' }))).toEqual({
      items: [{ id: 'a' }],
      total: 25,
      page: 1,
      limit: 12,
      totalPages: 3,
    });
  });

  it('caches a list for at least a minute', async () => {
    await service.getList(query({ type: 'MOVIE' }));

    expect(cache.getOrSet).toHaveBeenCalledWith(
      expect.stringContaining('media:list:'),
      MEDIA_LIST_CACHE_TTL_SECONDS,
      expect.any(Function),
    );
    expect(MEDIA_LIST_CACHE_TTL_SECONDS).toBeGreaterThanOrEqual(60);
  });

  it('serves a hit without touching the database', async () => {
    const hit = { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
    cache.getOrSet.mockResolvedValue(hit);

    expect(await service.getList(query({ type: 'TV' }))).toBe(hit);
    expect(repository.getList).not.toHaveBeenCalled();
  });

  it('gives the same key to the same query and different keys to different ones', async () => {
    await service.getList(query({ type: 'MOVIE' }));
    await service.getList(query({ type: 'MOVIE' }));
    await service.getList(query({ type: 'TV' }));
    await service.getList(query({})); // every type
    await service.getList(query({ type: 'MOVIE', page: 2 }));
    await service.getList(query({ type: 'MOVIE', minRating: 7 }));

    const keys = cache.getOrSet.mock.calls.map((c: unknown[]) => c[0]);
    expect(keys[0]).toBe(keys[1]);
    expect(new Set(keys).size).toBe(5);
  });

  it('stops reading old entries once the version is bumped', async () => {
    await service.getList(query({ type: 'MOVIE' }));
    cache.getVersion.mockResolvedValue(1);
    await service.getList(query({ type: 'MOVIE' }));

    const keys = cache.getOrSet.mock.calls.map((c: unknown[]) => c[0]);
    expect(keys[0]).not.toBe(keys[1]);
  });

  it('does not cache a typed search', async () => {
    await service.getList(query({ type: 'MOVIE', search: 'berserk' }));

    expect(cache.getOrSet).not.toHaveBeenCalled();
    expect(repository.getList).toHaveBeenCalledTimes(1);
  });
});

describe('MediaService.getDetails', () => {
  const details = { genres: ['Drama'] };
  let repository: { findDetails: jest.Mock; saveDetails: jest.Mock };
  let provider: { type: 'MOVIE'; getById: jest.Mock };
  let service: MediaService;

  beforeEach(() => {
    repository = { findDetails: jest.fn(), saveDetails: jest.fn() };
    provider = {
      type: 'MOVIE',
      getById: jest.fn().mockResolvedValue({ details }),
    };
    service = new MediaService(
      [provider as unknown as MediaProvider],
      repository as unknown as MediaRepository,
      {} as RedisCacheService,
    );
  });

  it('returns stored details without asking the source', async () => {
    repository.findDetails.mockResolvedValue({ type: 'MOVIE', details });

    expect(await service.getDetails('a')).toEqual(details);
    expect(provider.getById).not.toHaveBeenCalled();
  });

  it('fetches and stores missing details', async () => {
    repository.findDetails.mockResolvedValue({
      type: 'MOVIE',
      externalId: '550',
      details: null,
    });

    expect(await service.getDetails('a')).toEqual(details);
    expect(provider.getById).toHaveBeenCalledWith('550');
    expect(repository.saveDetails).toHaveBeenCalledWith('a', details);
  });

  it('throws 404 for unknown media', async () => {
    repository.findDetails.mockResolvedValue(null);

    await expect(service.getDetails('a')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
