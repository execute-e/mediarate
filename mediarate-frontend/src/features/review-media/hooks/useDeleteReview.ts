import { deleteMyReview } from "@/src/entities/review";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useReviewError } from "./useReviewError";
import { useSyncAfterReviewChange } from "./useSyncAfterReviewChange";

export function useDeleteReview(mediaId: string) {
  const sync = useSyncAfterReviewChange(mediaId);
  const onError = useReviewError(mediaId);

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteMyReview(mediaId),
    onSuccess: () => {
      toast.success("Your review was deleted");
      return sync({ review: null, isBlocked: false });
    },
    onError,
  });

  return { mutate, isPending };
}
