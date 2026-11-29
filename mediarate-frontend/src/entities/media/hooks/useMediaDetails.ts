import { useQuery } from "@tanstack/react-query";
import { MediaApi } from "../api/media-api";

export function useMediaDetails(id: string) {
  const { data, isLoading, error } = useQuery({
    ...MediaApi.byIdQueryOptions(id),
  });

  return { data, isLoading, error };
}
