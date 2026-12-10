import { BadRequestException } from '@nestjs/common';
import { OpenLibraryBookProvider } from './open-library-book.provider';
import { OpenLibraryClient } from '../clients/open-library/open-library.client';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';

describe('OpenLibraryBookProvider', () => {
  let client: {
    search: jest.Mock;
    getWork: jest.Mock;
    getRatings: jest.Mock;
    getWorkStats: jest.Mock;
  };
  let cache: { get: jest.Mock; set: jest.Mock };
  let provider: OpenLibraryBookProvider;

  beforeEach(() => {
    client = {
      search: jest.fn(),
      getWork: jest.fn(),
      getRatings: jest.fn(),
      getWorkStats: jest.fn().mockResolvedValue(undefined),
    };
    cache = { get: jest.fn().mockResolvedValue(null), set: jest.fn() };
    provider = new OpenLibraryBookProvider(
      client as unknown as OpenLibraryClient,
      cache as unknown as RedisCacheService,
    );
  });

  it('maps search docs, doubling the 1-5 rating and numbering the id', async () => {
    client.search.mockResolvedValue({
      docs: [
        {
          key: '/works/OL893414W',
          title: 'Dune',
          first_publish_year: 1965,
          cover_i: 42,
          ratings_average: 4.25,
        },
        { key: '/books/OL1M', title: 'not a work' },
      ],
    });

    const result = await provider.search('Dune');

    expect(result).toEqual([
      {
        externalId: '893414',
        platform: 'OPEN_LIBRARY',
        type: 'BOOK',
        title: 'Dune',
        description: null,
        imageUrl: 'https://covers.openlibrary.org/b/id/42-L.jpg',
        releaseDate: new Date(Date.UTC(1965, 0, 1)),
        externalRating: 8.5,
      },
    ]);
    expect(cache.set).toHaveBeenCalled();
  });

  it('revives release dates from the cache', async () => {
    cache.get.mockResolvedValue([{ title: 'x', releaseDate: '1965-01-01' }]);

    const [r] = await provider.search(' Dune ');

    expect(cache.get).toHaveBeenCalledWith('open-library:search:v1:dune');
    expect(r.releaseDate).toBeInstanceOf(Date);
    expect(client.search).not.toHaveBeenCalled();
  });

  it('loads a work with its description and rating', async () => {
    client.getWork.mockResolvedValue({
      key: '/works/OL1W',
      type: { key: '/type/work' },
      title: 'Dune',
      description: { value: 'A desert.\r\n\r\n----------\nSource: x' },
      covers: [-1, 7],
      first_publish_date: 'August 1965',
    });
    client.getRatings.mockResolvedValue({ summary: { average: 4, count: 3 } });

    expect(await provider.getById('1')).toMatchObject({
      externalId: '1',
      description: 'A desert.',
      imageUrl: 'https://covers.openlibrary.org/b/id/7-L.jpg',
      releaseDate: new Date(Date.UTC(1965, 0, 1)),
      externalRating: 8,
    });
  });

  it('still returns the book when ratings fail or are empty', async () => {
    client.getWork.mockResolvedValue({
      key: '/works/OL1W',
      type: { key: '/type/work' },
    });
    client.getRatings.mockRejectedValue(new Error('down'));

    expect(await provider.getById('1')).toMatchObject({
      title: 'OL1W',
      externalRating: null,
    });
  });

  it('builds details, keeping only subjects that name a genre', async () => {
    client.getWork.mockResolvedValue({
      key: '/works/OL1W',
      type: { key: '/type/work' },
      subjects: ['Science fiction', 'science fiction', 'nyt:fiction=2020'],
    });
    client.getRatings.mockResolvedValue({ summary: { average: 4, count: 3 } });
    client.getWorkStats.mockResolvedValue({
      author_name: ['Frank Herbert'],
      number_of_pages_median: 604,
    });

    const { details } = await provider.getById('1');

    expect(details?.genres).toEqual(['Science fiction']);
    expect(details?.facts).toEqual([
      { label: 'Authors', value: 'Frank Herbert' },
      { label: 'Pages', value: '604' },
    ]);
  });

  it('rejects a non-numeric id', async () => {
    await expect(provider.getById('../x')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(client.getWork).not.toHaveBeenCalled();
  });
});
