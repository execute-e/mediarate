import { upsertMyReview, UpsertReviewBody } from "@/src/entities/review";
import { trackEvent } from "@/src/shared/lib/analytics";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useReviewError } from "./useReviewError";
import { useSyncAfterReviewChange } from "./useSyncAfterReviewChange";

export function useUpsertReview(mediaId: string) {
  const sync = useSyncAfterReviewChange(mediaId);
  const onError = useReviewError(mediaId);

  const { mutate, isPending } = useMutation({
    mutationFn: (body: UpsertReviewBody) => upsertMyReview(mediaId, body),
    onSuccess: (review) => {
      trackEvent("review_saved");
      toast.success("Your review was saved");
      return sync({ review, isBlocked: false });
    },
    onError,
  });

  return { mutate, isPending };
}
