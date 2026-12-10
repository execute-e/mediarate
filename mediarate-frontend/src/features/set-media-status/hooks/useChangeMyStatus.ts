import {
  deleteMyStatus,
  MediaStatusApi,
  MediaStatusType,
  setMyStatus,
} from "@/src/entities/media-status";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// * one hook for both directions: a status is set, changed or removed (null)
export function useChangeMyStatus(mediaId: string) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (status: MediaStatusType | null) => {
      if (!status) {
        await deleteMyStatus(mediaId);
        return null;
      }
      return setMyStatus(mediaId, status);
    },
    onSuccess: (saved) => {
      toast.success(saved ? "Status saved" : "Removed from your lists");
      queryClient.setQueryData(
        MediaStatusApi.myStatusQueryOptions(mediaId).queryKey,
        { status: saved },
      );
      // * profile lists (every filter) are stale now
      return queryClient.invalidateQueries({
        queryKey: [MediaStatusApi.baseKey, "user"],
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return { mutate, isPending };
}
