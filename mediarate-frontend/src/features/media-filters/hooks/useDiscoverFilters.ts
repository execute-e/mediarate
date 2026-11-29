import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  buildDiscoverParams,
  DiscoverFilters,
  parseDiscoverParams,
} from "../model/discover-params";

interface SetFiltersOptions {
  replace?: boolean;
}

export function useDiscoverFilters() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filters = parseDiscoverParams(searchParams);

  const getHref = (patch: Partial<DiscoverFilters>) => {
    const query = buildDiscoverParams({ ...filters, ...patch }).toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const setFilters = (
    patch: Partial<DiscoverFilters>,
    { replace = false }: SetFiltersOptions = {},
  ) => {
    const href = getHref({ page: 1, ...patch });

    if (replace) {
      router.replace(href, { scroll: false });
    } else {
      router.push(href, { scroll: false });
    }
  };

  return { filters, setFilters, getHref };
}
