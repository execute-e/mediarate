import { useInfiniteQuery } from "@tanstack/react-query";
import { ReviewApi } from "../api/review-api";

export function useUserReviews(username: string) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(ReviewApi.userReviewsInfiniteQueryOptions(username));

  return {
    reviews: data?.pages.flatMap((page) => page.items),
    // * every page carries the same total, the first one is enough
    total: data?.pages[0]?.total,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
}
