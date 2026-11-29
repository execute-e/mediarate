import { MediaApi } from "@/src/entities/media";
import { useDebounce } from "@/src/shared/hooks/use-debounce";
import { useQuery } from "@tanstack/react-query";
import {
  SEARCH_QUERY_MIN_LENGTH,
  SEARCH_DEBOUNCE_MS,
} from "@/src/shared/const/search-const";

export function useSearchByTitle(query: string) {
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DEBOUNCE_MS);
  const isQueryValid = debouncedQuery.length >= SEARCH_QUERY_MIN_LENGTH;

  const { data, isLoading, isPlaceholderData, error } = useQuery({
    ...MediaApi.searchByTitleQueryOptions(debouncedQuery),
    enabled: isQueryValid,
  });

  return {
    data: isQueryValid ? data : undefined,
    isLoading,
    isPlaceholderData,
    error,
    isQueryValid,
  };
}
