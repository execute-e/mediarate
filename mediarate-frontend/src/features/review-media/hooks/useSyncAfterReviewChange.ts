import { MediaApi } from "@/src/entities/media";
import { MyReview, ReviewApi } from "@/src/entities/review";
import { useQueryClient } from "@tanstack/react-query";

// * a review changes my review, the reviews list and the media rating (db trigger)
export function useSyncAfterReviewChange(mediaId: string) {
  const queryClient = useQueryClient();

  return (myReview: MyReview) => {
    queryClient.setQueryData(
      ReviewApi.myReviewQueryOptions(mediaId).queryKey,
      myReview,
    );

    return Promise.all([
      queryClient.invalidateQueries({
        queryKey: ReviewApi.listInfiniteQueryOptions(mediaId).queryKey,
      }),
      queryClient.invalidateQueries({ queryKey: [MediaApi.baseKey] }),
    ]);
  };
}
