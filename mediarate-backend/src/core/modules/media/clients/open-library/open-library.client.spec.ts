import {
  BadGatewayException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import {
  HttpRequestError,
  jsonFetchWrapper,
} from '@/shared/lib/json-fetch-wrapper';
import { OpenLibraryClient } from './open-library.client';

jest.mock('@/shared/lib/json-fetch-wrapper', () => ({
  ...jest.requireActual<object>('@/shared/lib/json-fetch-wrapper'),
  jsonFetchWrapper: jest.fn(),
}));

const fetchMock = jest.mocked(jsonFetchWrapper);

describe('OpenLibraryClient', () => {
  const client = new OpenLibraryClient();

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    fetchMock.mockReset();
  });

  it('searches with an identifying user agent', async () => {
    fetchMock.mockResolvedValue({ docs: [] });

    await client.search('dune');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain('https://openlibrary.org/search.json?q=dune');
    expect(init?.headers).toMatchObject({
      'User-Agent': expect.stringContaining('mediarate') as string,
    });
  });

  it('treats a rejected stop-word query as no results', async () => {
    fetchMock.mockRejectedValue(new HttpRequestError('u', 422));

    await expect(client.search('the')).resolves.toEqual({ docs: [] });
  });

  it('follows a redirect to the merged work', async () => {
    fetchMock
      .mockResolvedValueOnce({
        key: '/works/OL1W',
        type: { key: '/type/redirect' },
        location: '/works/OL2W',
      })
      .mockResolvedValueOnce({
        key: '/works/OL2W',
        type: { key: '/type/work' },
      });

    expect((await client.getWork('1')).key).toBe('/works/OL2W');
  });

  it('maps upstream errors', async () => {
    fetchMock.mockRejectedValueOnce(new HttpRequestError('u', 404));
    await expect(client.getWork('1')).rejects.toBeInstanceOf(NotFoundException);

    fetchMock.mockRejectedValueOnce(new HttpRequestError('u', 429));
    await expect(client.getWork('1')).rejects.toBeInstanceOf(HttpException);

    fetchMock.mockRejectedValueOnce(new HttpRequestError('u', 500));
    await expect(client.getWork('1')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
