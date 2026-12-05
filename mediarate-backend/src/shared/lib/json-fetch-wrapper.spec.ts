import { HttpRequestError, jsonFetchWrapper } from './json-fetch-wrapper';

const ITEMS_URL = 'https://api.example.com/items';

function mockFetch(impl: typeof fetch) {
  return jest.spyOn(global, 'fetch').mockImplementation(impl);
}

function lastInit(spy: ReturnType<typeof mockFetch>) {
  return spy.mock.calls.at(-1)![1]!;
}

// * a server that never answers: the request ends only when it is aborted
function hangUntilAborted(_: unknown, init?: RequestInit) {
  return new Promise<Response>((_resolve, reject) => {
    init!.signal!.addEventListener('abort', () =>
      reject(init!.signal!.reason as Error),
    );
  });
}

describe('jsonFetchWrapper', () => {
  afterEach(() => jest.restoreAllMocks());

  it('returns the parsed json of the response', async () => {
    mockFetch(() => Promise.resolve(Response.json({ id: 1 })));

    await expect(jsonFetchWrapper(ITEMS_URL)).resolves.toEqual({ id: 1 });
  });

  it('sends the json option as a json body', async () => {
    const spy = mockFetch(() => Promise.resolve(Response.json({})));

    await jsonFetchWrapper(ITEMS_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer key' },
      json: { title: 'Dune' },
    });

    const init = lastInit(spy);
    const headers = new Headers(init.headers);
    expect(init.body).toBe('{"title":"Dune"}');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(headers.get('Authorization')).toBe('Bearer key');
  });

  it('returns undefined for a response without a body', async () => {
    mockFetch(() => Promise.resolve(new Response(null, { status: 204 })));

    await expect(jsonFetchWrapper(ITEMS_URL)).resolves.toBeUndefined();
  });

  it('throws with the status and the body of an error response', async () => {
    mockFetch(() =>
      Promise.resolve(new Response('invalid api key', { status: 401 })),
    );

    const error = await jsonFetchWrapper(ITEMS_URL).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpRequestError);
    expect(error).toMatchObject({
      status: 401,
      body: 'invalid api key',
      url: ITEMS_URL,
    });
  });

  it('throws without a status when there is no response', async () => {
    const networkError = new TypeError('fetch failed');
    mockFetch(() => Promise.reject(networkError));

    const error = await jsonFetchWrapper(ITEMS_URL).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpRequestError);
    expect(error).toMatchObject({ status: undefined, cause: networkError });
  });

  it('gives up after the timeout', async () => {
    mockFetch(hangUntilAborted);

    const error = await jsonFetchWrapper(ITEMS_URL, { timeoutMs: 10 }).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(HttpRequestError);
    expect((error as HttpRequestError).cause).toMatchObject({
      name: 'TimeoutError',
    });
  });

  it("can still be aborted by the caller's signal", async () => {
    mockFetch(hangUntilAborted);
    const controller = new AbortController();

    const request = jsonFetchWrapper(ITEMS_URL, { signal: controller.signal });
    controller.abort();
    const error = await request.catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpRequestError);
    expect((error as HttpRequestError).cause).toMatchObject({
      name: 'AbortError',
    });
  });
});
