import { useInfiniteQuery } from "@tanstack/react-query";
import { MediaStatusApi } from "../api/media-status-api";
import { MediaStatusType } from "../model/types";

export function useUserStatuses(
  username: string,
  status: MediaStatusType | undefined,
) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(
    MediaStatusApi.userStatusesInfiniteQueryOptions(username, status),
  );

  return {
    statuses: data?.pages.flatMap((page) => page.items),
    // * every page carries the same total, the first one is enough
    total: data?.pages[0]?.total,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
}
