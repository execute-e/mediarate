import { nestApi } from "@/src/shared/api/instances/nest-api";
import { Schema } from "@/src/shared/api/lib/api-types";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { infiniteQueryOptions } from "@tanstack/react-query";

const PAGE_SIZE = 20;

export type FollowKind = "followers" | "following";

export const FollowApi = {
  baseKey: "follows",
  listInfiniteQueryOptions: (username: string, kind: FollowKind) =>
    infiniteQueryOptions({
      queryKey: [FollowApi.baseKey, username, kind],
      queryFn: ({ pageParam }) =>
        nestApi.get<Schema<"FollowUserListResponseDto">>(
          BACKEND_ROUTES.follows(username, kind, {
            page: pageParam,
            limit: PAGE_SIZE,
          }),
        ),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    }),
};

export async function setFollowing(username: string, isFollowing: boolean) {
  const path = BACKEND_ROUTES.follow(username);
  return isFollowing ? nestApi.put<void>(path) : nestApi.delete<void>(path);
}
