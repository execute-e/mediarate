import { NEST_API_URL, NEST_PUBLIC_API_URL } from "../config";
import { createApi } from "../lib/json-api";
import { nextApi } from "./next-api";
import { useAuthStore } from "../../auth";
import { ROUTES } from "../../const/routes";
import { ACCESS_TOKEN_COOKIE_NAME } from "../const/cookies-const";
import { getProxyHeader } from "../lib/proxy-headers";
import { endBannedSession } from "../lib/end-banned-session";

let refreshPromise: Promise<string | null> | null = null;

export function refreshAccessToken() {
  refreshPromise ??= nextApi
    .post<{ accessToken: string }>(ROUTES.apiRefresh())
    .then(({ accessToken }) => {
      useAuthStore.getState().setAccessToken(accessToken);
      return accessToken;
    })
    .catch(() => {
      useAuthStore.getState().clearAccessToken();
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// * the server talks to the backend directly, the browser through the public address
const baseUrl =
  typeof window === "undefined" ? NEST_API_URL : NEST_PUBLIC_API_URL;

export const nestApi = createApi(baseUrl, {
  getToken: async () => {
    if (typeof window === "undefined") {
      const { cookies } = await import("next/headers");
      return (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME)?.value;
    }
    return useAuthStore.getState().accessToken;
  },
  onBanned: () => void endBannedSession(),
  onUnauthorized: () =>
    typeof window === "undefined" ? null : refreshAccessToken(),
  getHeaders: async () => {
    if (typeof window !== "undefined") return undefined;
    const { headers } = await import("next/headers");
    return getProxyHeader(await headers());
  },
});
