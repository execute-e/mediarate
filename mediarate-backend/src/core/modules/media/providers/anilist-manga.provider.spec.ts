import { BadRequestException } from '@nestjs/common';
import { AnilistMangaProvider } from './anilist-manga.provider';
import { AnilistClient } from '../clients/anilist/anilist.client';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import { AnilistMedia } from '../clients/anilist/anilist.types';

const manga = (over: Partial<AnilistMedia> = {}): AnilistMedia => ({
  id: 30002,
  title: { english: 'Berserk', romaji: 'Berserk romaji' },
  description: 'Line one<br>\n<br>\n<i>Notes</i> <a href="x">link</a>',
  coverImage: { large: 'https://s4.anilist.co/cover.jpg' },
  startDate: { year: 1989, month: 8, day: 25 },
  averageScore: 92,
  ...over,
});

describe('AnilistMangaProvider', () => {
  let client: { query: jest.Mock };
  let cache: { get: jest.Mock; set: jest.Mock };
  let provider: AnilistMangaProvider;

  beforeEach(() => {
    client = { query: jest.fn() };
    cache = { get: jest.fn().mockResolvedValue(null), set: jest.fn() };
    provider = new AnilistMangaProvider(
      client as unknown as AnilistClient,
      cache as unknown as RedisCacheService,
    );
  });

  describe('normalizing', () => {
    const getOne = async (m: AnilistMedia) => {
      client.query.mockResolvedValue({ Media: m });
      return provider.getById('30002');
    };

    it('maps the fields', async () => {
      expect(await getOne(manga())).toEqual({
        externalId: '30002',
        platform: 'ANILIST',
        type: 'MANGA',
        title: 'Berserk',
        description: 'Line one\n\nNotes link',
        imageUrl: 'https://s4.anilist.co/cover.jpg',
        releaseDate: new Date(Date.UTC(1989, 7, 25)),
        externalRating: 9.2,
        details: expect.any(Object) as unknown,
      });
    });

    it('maps the details', async () => {
      const r = await getOne({
        ...manga(),
        genres: ['Action'],
        status: 'NOT_YET_RELEASED',
        volumes: 41,
        chapters: null,
        countryOfOrigin: 'JP',
        staff: {
          edges: [
            { role: 'Story & Art', node: { name: { full: 'Kentarou Miura' } } },
            { role: 'Translator', node: { name: { full: 'Somebody' } } },
          ],
        },
        characters: {
          edges: [
            { role: 'MAIN', node: { name: { full: 'Guts' }, image: null } },
          ],
        },
      } as AnilistMedia);

      expect(r.details).toMatchObject({
        genres: ['Action'],
        facts: [
          { label: 'Story', value: 'Kentarou Miura' },
          { label: 'Art', value: 'Kentarou Miura' },
          { label: 'Status', value: 'Not yet released' },
          { label: 'Volumes', value: '41' },
          { label: 'Country', value: 'Japan' },
        ],
        people: [{ name: 'Guts', role: 'Main', imageUrl: null }],
      });
    });

    it('falls back to the romaji title', async () => {
      const r = await getOne(
        manga({ title: { english: null, romaji: 'Kimetsu' } }),
      );
      expect(r.title).toBe('Kimetsu');
    });

    it('keeps nulls as nulls', async () => {
      const r = await getOne(
        manga({
          description: null,
          coverImage: null,
          startDate: null,
          averageScore: null,
        }),
      );
      expect(r).toMatchObject({
        description: null,
        imageUrl: null,
        releaseDate: null,
        externalRating: null,
      });
    });

    it('keeps a zero score instead of treating it as missing', async () => {
      expect((await getOne(manga({ averageScore: 0 }))).externalRating).toBe(0);
    });

    it('handles a start date with only the year', async () => {
      const r = await getOne(
        manga({ startDate: { year: 2001, month: null, day: null } }),
      );
      expect(r.releaseDate).toEqual(new Date(Date.UTC(2001, 0, 1)));
    });

    it('has no date when even the year is unknown', async () => {
      const r = await getOne(
        manga({ startDate: { year: null, month: 5, day: 1 } }),
      );
      expect(r.releaseDate).toBeNull();
    });

    it('turns an empty description into null', async () => {
      expect((await getOne(manga({ description: '<br> ' }))).description).toBe(
        null,
      );
    });
  });

  describe('search', () => {
    it('asks AniList and caches the result on a miss', async () => {
      client.query.mockResolvedValue({ Page: { media: [manga()] } });

      const r = await provider.search('  BeRserk ');

      expect(r).toHaveLength(1);
      expect(client.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ search: '  BeRserk ' }),
      );
      expect(cache.get).toHaveBeenCalledWith('anilist:search:v1:MANGA:berserk');
      expect(cache.set).toHaveBeenCalledWith(
        'anilist:search:v1:MANGA:berserk',
        r,
        expect.any(Number),
      );
    });

    it('answers from the cache without calling AniList, with real dates', async () => {
      cache.get.mockResolvedValue([
        {
          ...manga(),
          externalId: '1',
          releaseDate: '1989-08-25T00:00:00.000Z',
        },
        { ...manga(), externalId: '2', releaseDate: null },
      ]);

      const r = await provider.search('berserk');

      expect(client.query).not.toHaveBeenCalled();
      expect(r[0].releaseDate).toEqual(new Date('1989-08-25T00:00:00.000Z'));
      expect(r[1].releaseDate).toBeNull();
    });

    it('does not cache a failed request', async () => {
      client.query.mockRejectedValue(new Error('boom'));

      await expect(provider.search('x')).rejects.toThrow('boom');
      expect(cache.set).not.toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    it.each(['abc', '1.5', '-1', '1; drop', ''])(
      'rejects the id %p without calling AniList',
      async (id) => {
        await expect(provider.getById(id)).rejects.toBeInstanceOf(
          BadRequestException,
        );
        expect(client.query).not.toHaveBeenCalled();
      },
    );

    it('sends the id as a number', async () => {
      client.query.mockResolvedValue({ Media: manga() });
      await provider.getById('30002');
      expect(client.query).toHaveBeenCalledWith(expect.any(String), {
        id: 30002,
      });
    });
  });
});
