import { MediaApi } from "@/src/entities/media";
import { deleteReview, ReviewApi } from "@/src/entities/review";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useDeleteAnyReview(mediaId: string, reviewId: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteReview(mediaId, reviewId),
    onSuccess: () => {
      toast.success("The review was deleted");
      // * the review is in every list (media page, profile, latest),
      // * and the db trigger has changed the media rating
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: [ReviewApi.baseKey] }),
        queryClient.invalidateQueries({ queryKey: [MediaApi.baseKey] }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
