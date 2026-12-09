import {
  BadGatewayException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { HttpRequestError } from '@/shared/lib/json-fetch-wrapper';
import { AnilistClient } from './anilist.client';
import { jsonFetchWrapper } from '@/shared/lib/json-fetch-wrapper';

jest.mock('@/shared/lib/json-fetch-wrapper', () => ({
  ...jest.requireActual<object>('@/shared/lib/json-fetch-wrapper'),
  jsonFetchWrapper: jest.fn(),
}));

const fetchMock = jest.mocked(jsonFetchWrapper);

describe('AnilistClient', () => {
  const client = new AnilistClient();

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    fetchMock.mockReset();
  });

  it('posts the query and variables separately', async () => {
    fetchMock.mockResolvedValue({ data: { ok: true } });

    expect(await client.query('query { x }', { id: 1 })).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://graphql.anilist.co',
      expect.objectContaining({
        method: 'POST',
        json: { query: 'query { x }', variables: { id: 1 } },
      }),
    );
  });

  it('turns 404 into NotFoundException', async () => {
    fetchMock.mockRejectedValue(new HttpRequestError('u', 404));
    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('turns 429 into a 429 with a readable message', async () => {
    fetchMock.mockRejectedValue(new HttpRequestError('u', 429));

    const err = await client.query('q', {}).catch((e: unknown) => e);

    expect(err).toBeInstanceOf(HttpException);
    expect((err as HttpException).getStatus()).toBe(429);
  });

  it('turns outages and network errors into BadGateway', async () => {
    fetchMock.mockRejectedValueOnce(new HttpRequestError('u', 500));
    fetchMock.mockRejectedValueOnce(new HttpRequestError('u'));

    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      BadGatewayException,
    );
    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });

  it('treats graphql errors in a 200 response as failures', async () => {
    fetchMock.mockResolvedValue({
      errors: [{ message: 'Not Found.', status: 404 }],
    });
    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      NotFoundException,
    );

    fetchMock.mockResolvedValue({ errors: [{ message: 'bad' }] });
    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });

  it('fails when the response has no data', async () => {
    fetchMock.mockResolvedValue({});
    await expect(client.query('q', {})).rejects.toBeInstanceOf(
      BadGatewayException,
    );
  });
});
