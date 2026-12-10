import { AnilistLightNovelProvider } from './anilist-light-novel.provider';
import { AnilistClient } from '../clients/anilist/anilist.client';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';

describe('AnilistLightNovelProvider', () => {
  let client: { query: jest.Mock };
  let cache: { get: jest.Mock; set: jest.Mock };
  let provider: AnilistLightNovelProvider;

  beforeEach(() => {
    client = { query: jest.fn() };
    cache = { get: jest.fn().mockResolvedValue(null), set: jest.fn() };
    provider = new AnilistLightNovelProvider(
      client as unknown as AnilistClient,
      cache as unknown as RedisCacheService,
    );
  });

  it('searches only the NOVEL format and caches under its own key', async () => {
    client.query.mockResolvedValue({ Page: { media: [] } });

    await provider.search('Re:Zero');

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining('format: NOVEL'),
      expect.anything(),
    );
    expect(cache.get).toHaveBeenCalledWith(
      'anilist:search:v1:LIGHT_NOVEL:re:zero',
    );
  });

  it('maps the result to the light novel type', async () => {
    client.query.mockResolvedValue({
      Media: {
        id: 1,
        title: { english: 'Overlord', romaji: null },
        description: null,
        coverImage: null,
        startDate: null,
        averageScore: 80,
      },
    });

    const r = await provider.getById('1');

    expect(r).toMatchObject({ type: 'LIGHT_NOVEL', platform: 'ANILIST' });
    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining('format: NOVEL'),
      expect.anything(),
    );
  });
});
