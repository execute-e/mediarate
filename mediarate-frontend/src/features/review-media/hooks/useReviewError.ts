import { ReviewApi } from "@/src/entities/review";
import { CONTENT_BLOCKED_CODE, hasErrorCode } from "@/src/shared/api/lib/ban";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useReviewError(mediaId: string) {
  const queryClient = useQueryClient();

  return (error: Error) => {
    toast.error(capitalize(error.message));

    // * blocked while the page was open: reload, so the form gives way to the notice
    if (hasErrorCode(error, CONTENT_BLOCKED_CODE)) {
      void queryClient.invalidateQueries({
        queryKey: ReviewApi.myReviewQueryOptions(mediaId).queryKey,
      });
    }
  };
}
