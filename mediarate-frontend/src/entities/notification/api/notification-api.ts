import { nestApi } from "@/src/shared/api/instances/nest-api";
import { Schema } from "@/src/shared/api/lib/api-types";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";

const PAGE_SIZE = 10;

export type Notification = Schema<"NotificationResponseDto">;

export const NotificationApi = {
  baseKey: "notification",
  // * userId is in the key so another account never sees these from the cache
  listInfiniteQueryOptions: (userId: string) =>
    infiniteQueryOptions({
      queryKey: [NotificationApi.baseKey, userId, "list"],
      queryFn: ({ pageParam }) =>
        nestApi.get<Schema<"NotificationListResponseDto">>(
          BACKEND_ROUTES.notifications({ page: pageParam, limit: PAGE_SIZE }),
        ),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
  unreadCountQueryOptions: (userId: string) =>
    queryOptions({
      queryKey: [NotificationApi.baseKey, userId, "unread"],
      queryFn: () =>
        nestApi.get<Schema<"UnreadCountResponseDto">>(
          BACKEND_ROUTES.unreadNotificationsCount(),
        ),
    }),
};

export async function readNotification(id: string) {
  return nestApi.put<void>(BACKEND_ROUTES.readNotification(id));
}

export async function readAllNotifications() {
  return nestApi.put<void>(BACKEND_ROUTES.readAllNotifications());
}
