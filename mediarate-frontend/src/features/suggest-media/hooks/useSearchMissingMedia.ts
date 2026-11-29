import { MediaApi, MediaType } from "@/src/entities/media";
import {
  SEARCH_DEBOUNCE_MS,
  SEARCH_QUERY_MIN_LENGTH,
} from "@/src/shared/const/search-const";
import { useDebounce } from "@/src/shared/hooks/use-debounce";
import { useQuery } from "@tanstack/react-query";

export function useSearchMissingMedia(type: MediaType, query: string) {
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DEBOUNCE_MS);
  const isQueryValid = debouncedQuery.length >= SEARCH_QUERY_MIN_LENGTH;

  const { data, isLoading, isPlaceholderData, error } = useQuery({
    ...MediaApi.searchMissingQueryOptions(type, debouncedQuery),
    enabled: isQueryValid,
  });

  return {
    data: isQueryValid ? data : undefined,
    isLoading,
    isPlaceholderData,
    error,
  };
}
