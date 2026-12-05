const DEFAULT_TIMEOUT_MS = 10 * 1000;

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

export interface JsonFetchInit extends RequestInit {
  // * sent as the request body with a json content type
  json?: unknown;
  timeoutMs?: number;
}

export async function jsonFetchWrapper<T>(
  url: string,
  { json, timeoutMs = DEFAULT_TIMEOUT_MS, signal, ...init }: JsonFetchInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (json !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // * the caller's signal still works alongside the timeout
  const timeout = AbortSignal.timeout(timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
      body: json === undefined ? init.body : JSON.stringify(json),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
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

  // * 204 and other responses without a body
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
