import { useQuery } from "@tanstack/react-query";
import { MediaApi } from "../api/media-api";

export function useMediaExtras(id: string) {
  const { data, isLoading } = useQuery(MediaApi.extrasQueryOptions(id));

  return { extras: data, isLoading };
}
