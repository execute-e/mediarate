import { Test } from '@nestjs/testing';
import { AnilistClient } from '../clients/anilist/anilist.client';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import { AnilistMangaProvider } from './anilist-manga.provider';
import { AnilistLightNovelProvider } from './anilist-light-novel.provider';

// * the other specs build providers by hand, this one checks that Nest itself
// * injects the client and the cache into the subclasses of AnilistProvider
describe('AniList providers dependency injection', () => {
  it.each([AnilistMangaProvider, AnilistLightNovelProvider])(
    'injects the client and the cache into %p',
    async (Provider) => {
      const cache = { get: jest.fn().mockResolvedValue([]), set: jest.fn() };
      const module = await Test.createTestingModule({
        providers: [
          Provider,
          { provide: AnilistClient, useValue: { query: jest.fn() } },
          { provide: RedisCacheService, useValue: cache },
        ],
      }).compile();

      await expect(module.get(Provider).search('x')).resolves.toEqual([]);
      expect(cache.get).toHaveBeenCalled();
    },
  );
});
