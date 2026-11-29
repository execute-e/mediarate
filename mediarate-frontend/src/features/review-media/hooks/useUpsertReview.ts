import { upsertMyReview, UpsertReviewBody } from "@/src/entities/review";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSyncAfterReviewChange } from "./useSyncAfterReviewChange";

export function useUpsertReview(mediaId: string) {
  const sync = useSyncAfterReviewChange(mediaId);

  const { mutate, isPending } = useMutation({
    mutationFn: (body: UpsertReviewBody) => upsertMyReview(mediaId, body),
    onSuccess: (review) => {
      toast.success("Your review was saved");
      return sync({ review });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
