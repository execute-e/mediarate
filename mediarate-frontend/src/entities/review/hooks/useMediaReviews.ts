import { useInfiniteQuery } from "@tanstack/react-query";
import { ReviewApi } from "../api/review-api";

export function useMediaReviews(mediaId: string) {
  const { data, isLoading, error, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery(ReviewApi.listInfiniteQueryOptions(mediaId));

  return {
    reviews: data?.pages.flatMap((page) => page.items),
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
}
