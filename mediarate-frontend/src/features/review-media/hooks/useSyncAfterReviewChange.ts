import { MediaApi } from "@/src/entities/media";
import { MyReview, ReviewApi } from "@/src/entities/review";
import { useQueryClient } from "@tanstack/react-query";

// * a review changes my review, every review list (media page, profile, latest)
// * and the media rating (db trigger)
export function useSyncAfterReviewChange(mediaId: string) {
  const queryClient = useQueryClient();

  return (myReview: MyReview) => {
    queryClient.setQueryData(
      ReviewApi.myReviewQueryOptions(mediaId).queryKey,
      myReview,
    );

    return Promise.all([
      queryClient.invalidateQueries({ queryKey: [ReviewApi.baseKey] }),
      queryClient.invalidateQueries({ queryKey: [MediaApi.baseKey] }),
    ]);
  };
}
