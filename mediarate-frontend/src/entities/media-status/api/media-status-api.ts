import { nestApi } from "@/src/shared/api/instances/nest-api";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { MEDIA_STATUSES_PAGE_SIZE } from "../const/media-status-const";
import {
  MediaStatus,
  MediaStatusType,
  MediaStatusWithMediaList,
  MyMediaStatus,
} from "../model/types";

export const MediaStatusApi = {
  baseKey: "media-status",
  myStatusQueryOptions: (mediaId: string) =>
    queryOptions({
      queryKey: [MediaStatusApi.baseKey, "me", mediaId],
      queryFn: () => getMyStatus(mediaId),
    }),
  // * status undefined = every list at once
  userStatusesInfiniteQueryOptions: (
    username: string,
    status: MediaStatusType | undefined,
  ) =>
    infiniteQueryOptions({
      queryKey: [MediaStatusApi.baseKey, "user", username, status ?? "all"],
      queryFn: ({ pageParam }) => getUserStatuses(username, status, pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
};

export async function getMyStatus(mediaId: string) {
  return nestApi.get<MyMediaStatus>(BACKEND_ROUTES.myStatus(mediaId));
}

export async function setMyStatus(mediaId: string, status: MediaStatusType) {
  return nestApi.put<MediaStatus>(BACKEND_ROUTES.myStatus(mediaId), {
    json: { status },
  });
}

export async function deleteMyStatus(mediaId: string) {
  return nestApi.delete<void>(BACKEND_ROUTES.myStatus(mediaId));
}

export async function getUserStatuses(
  username: string,
  status: MediaStatusType | undefined,
  page: number,
) {
  return nestApi.get<MediaStatusWithMediaList>(
    BACKEND_ROUTES.userStatuses(username, {
      page,
      limit: MEDIA_STATUSES_PAGE_SIZE,
      status,
    }),
  );
}
