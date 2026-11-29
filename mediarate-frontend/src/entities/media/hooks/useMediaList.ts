import { useQuery } from "@tanstack/react-query";
import { MediaApi } from "../api/media-api";
import { MediaListQuery } from "../model/types";

export function useMediaList(query: MediaListQuery) {
  const { data, isLoading, isPlaceholderData, error } = useQuery({
    ...MediaApi.listQueryOptions(query),
  });

  return { data, isLoading, isPlaceholderData, error };
}
