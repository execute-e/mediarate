import { MediaStatusApi } from "@/src/entities/media-status";
import { useQuery } from "@tanstack/react-query";

export function useMyStatus(mediaId: string, enabled: boolean) {
  const { data, isLoading, error } = useQuery({
    ...MediaStatusApi.myStatusQueryOptions(mediaId),
    enabled,
  });

  return { status: data?.status, isLoading, error };
}
