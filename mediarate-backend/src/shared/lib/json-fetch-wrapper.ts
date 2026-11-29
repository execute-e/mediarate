const TIMEOUT_MS = 10000;

export class HttpRequestError extends Error {
  public constructor(
    public readonly url: string,
    public readonly status?: number,
    public readonly body?: string,
    options?: ErrorOptions,
  ) {
    super(`${status ?? 'no response'} ${url}`, options);
  }
}

export async function jsonFetchWrapper<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new HttpRequestError(url, undefined, undefined, { cause: error });
  }

  if (!res.ok) {
    throw new HttpRequestError(
      url,
      res.status,
      await res.text().catch(() => ''),
    );
  }

  return (await res.json()) as T;
}
