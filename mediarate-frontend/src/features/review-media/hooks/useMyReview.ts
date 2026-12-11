import { ReviewApi } from "@/src/entities/review";
import { useQuery } from "@tanstack/react-query";

export function useMyReview(mediaId: string, enabled: boolean) {
  const { data, isLoading, error } = useQuery({
    ...ReviewApi.myReviewQueryOptions(mediaId),
    enabled,
  });

  return {
    review: data?.review,
    isBlocked: !!data?.isBlocked,
    isLoading,
    error,
  };
}
