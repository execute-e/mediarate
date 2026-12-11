import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Patch = Record<string, string | null | undefined>;

// * filters, sort and page of the admin lists live in the url
export function useAdminParams() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const getHref = (patch: Patch) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const getPageHref = (next: number) =>
    getHref({ page: next > 1 ? String(next) : null });

  // * a new filter starts from the first page
  const setFilter = (patch: Patch) =>
    router.replace(getHref({ ...patch, page: null }), { scroll: false });

  // * anything may be typed into the address bar, unknown values are ignored
  const getOption = <T extends string>(
    key: string,
    options: Record<T, unknown>,
  ) => {
    const value = searchParams.get(key);
    return value && Object.hasOwn(options, value) ? (value as T) : undefined;
  };

  return {
    page,
    getParam: (key: string) => searchParams.get(key) ?? "",
    getOption,
    getPageHref,
    setFilter,
  };
}
