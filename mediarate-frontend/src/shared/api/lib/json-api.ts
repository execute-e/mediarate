import { MaybePromise } from "../../types/promises-types";
import { ApiError } from "./api-error";
import { ACCOUNT_BANNED_CODE, hasErrorCode } from "./ban";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type RequestOptions = Omit<RequestInit, "method"> & { json?: unknown };

interface JsonFetchWrapperParams {
  baseUrl: string;
  path: string;
  method: HttpMethod;
  options?: RequestOptions;
  isRetry?: boolean;
  anonymous?: boolean;
}

interface AuthOptions {
  getToken: () => MaybePromise<string | null | undefined>;
  onUnauthorized?: () => MaybePromise<string | null | undefined>;
  getHeaders?: () => MaybePromise<HeadersInit | undefined>;
  onBanned?: () => void;
}

const buildHeaders = (
  json: unknown,
  userHeaders?: HeadersInit,
  token?: string | null,
  extraHeaders?: HeadersInit,
) => {
  const headers = new Headers();
  if (json !== undefined) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (extraHeaders) {
    new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  }
  if (userHeaders) {
    new Headers(userHeaders).forEach((value, key) => headers.set(key, value));
  }

  return headers;
};

async function jsonFetchWrapper<T>(
  {
    baseUrl,
    path,
    method,
    options = {},
    isRetry = false,
    anonymous = false,
  }: JsonFetchWrapperParams,
  auth?: AuthOptions,
): Promise<T> {
  const { headers, body, json, ...rest } = options;
  const token = anonymous ? null : await auth?.getToken();
  const extraHeaders = await auth?.getHeaders?.();

  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: buildHeaders(json, headers, token, extraHeaders),
    body: json ? JSON.stringify(json) : body,
    method,
  });

  if (res.status === 401 && auth && token) {
    const error = await ApiError.from(res.clone());

    if (hasErrorCode(error, ACCOUNT_BANNED_CODE)) {
      auth.onBanned?.();
      // * pages open to guests must still render (on the server in particular),
      // * routes that need a user keep the original error
      return jsonFetchWrapper<T>(
        { baseUrl, path, method, options, isRetry: true, anonymous: true },
        auth,
      ).catch(() => {
        throw error;
      });
    }
  }

  if (res.status === 401 && auth?.onUnauthorized && !isRetry) {
    const freshToken = await auth.onUnauthorized();
    if (freshToken) {
      return jsonFetchWrapper<T>(
        { baseUrl, path, method, options, isRetry: true },
        auth,
      );
    }
  }

  if (!res.ok) {
    throw await ApiError.from(res);
  }

  if (res.status === 204) return undefined as T;

  const data = (await res.json()) as T;

  return data;
}

export function createApi(baseUrl: string, authOptions?: AuthOptions) {
  const createMethod = (method: HttpMethod) => {
    return <T>(path: string, options?: RequestOptions) =>
      jsonFetchWrapper<T>({ baseUrl, path, method, options }, authOptions);
  };

  return {
    get: createMethod("GET"),
    post: createMethod("POST"),
    put: createMethod("PUT"),
    patch: createMethod("PATCH"),
    delete: createMethod("DELETE"),
  };
}
