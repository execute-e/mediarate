import { useQuery } from "@tanstack/react-query";
import { ReviewApi } from "../api/review-api";

export function useLatestReviews(limit: number) {
  const { data, isLoading, error } = useQuery(
    ReviewApi.latestQueryOptions(limit),
  );

  return { data, isLoading, error };
}
