import { nestApi } from "@/src/shared/api/instances/nest-api";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import {
  ExternalMedia,
  Media,
  MediaExtras,
  MediaList,
  MediaListQuery,
  MediaType,
  SuggestMediaBody,
} from "../model/types";

export const MediaApi = {
  baseKey: "media",
  searchByTitleQueryOptions: (searchQuery: string) =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "search-by-title", searchQuery],
      queryFn: () => searchMediaByTitle(searchQuery),
      placeholderData: keepPreviousData,
    }),
  listQueryOptions: (query: MediaListQuery) =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "list", query],
      queryFn: () => getMediaList(query),
      placeholderData: keepPreviousData,
    }),
  randomTopQueryOptions: () =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "random-top"],
      queryFn: getRandomTopMedia,
      // * every answer is a new random pick: keep it while the page is open,
      // * so the posters don't change under the user, and drop it on leave
      staleTime: Infinity,
      gcTime: 0,
    }),
  searchMissingQueryOptions: (type: MediaType, searchQuery: string) =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "search-missing", type, searchQuery],
      queryFn: () => searchMissingMedia(type, searchQuery),
      placeholderData: keepPreviousData,
    }),
  extrasQueryOptions: (id: string) =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "extras", id],
      queryFn: () => getMediaExtras(id),
      // * they barely ever change
      staleTime: 60 * 60 * 1000,
      retry: 1,
    }),
  byIdQueryOptions: (id: string) =>
    queryOptions({
      queryKey: [MediaApi.baseKey, "details", id],
      queryFn: () => getMediaById(id),
      // * 404 won't fix itself, so don't waste time on retries
      retry: (failureCount, error) =>
        !isNotFoundError(error) && failureCount < 2,
    }),
};

export function isNotFoundError(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

// * on 409 the backend sends the id of the media that already exists
export function getExistingMediaId(error: unknown) {
  if (!(error instanceof ApiError) || error.status !== 409) return undefined;
  const { mediaId } = error.data;
  return typeof mediaId === "string" ? mediaId : undefined;
}

export async function searchMediaByTitle(searchQuery: string) {
  return nestApi.get<Media[]>(BACKEND_ROUTES.searchMediaByTitle(searchQuery));
}

export async function getMediaList(query: MediaListQuery) {
  return nestApi.get<MediaList>(BACKEND_ROUTES.mediaList(query));
}

export async function getRandomTopMedia() {
  return nestApi.get<Media[]>(BACKEND_ROUTES.randomTopMedia());
}

export async function getMediaById(id: string) {
  return nestApi.get<Media>(BACKEND_ROUTES.mediaById(id));
}

export async function getMediaExtras(id: string) {
  return nestApi.get<MediaExtras>(BACKEND_ROUTES.mediaExtras(id));
}

export async function searchMissingMedia(type: MediaType, searchQuery: string) {
  return nestApi.get<ExternalMedia[]>(
    BACKEND_ROUTES.searchMissingMedia({ type, searchQuery }),
  );
}

export async function suggestMedia(body: SuggestMediaBody) {
  return nestApi.post<Media>(BACKEND_ROUTES.suggestMedia(), { json: body });
}
