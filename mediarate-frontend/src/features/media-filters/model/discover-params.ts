import { MediaListQuery } from "@/src/entities/media";
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from "@/src/shared/const/search-const";
import { toSearchParams } from "@/src/shared/lib/utils/url-utils";
import z from "zod";

export type MediaSort = NonNullable<MediaListQuery["sort"]>;

export const MEDIA_SORT_LABELS = {
  rating: "Top rated",
  externalRating: "Source rating",
  newest: "Recently added",
  releaseDate: "Release date",
} as const satisfies Record<MediaSort, string>;

export const DEFAULT_MEDIA_SORT: MediaSort = "rating";

export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = new Date().getFullYear() + 10;

export const MIN_RATING_OPTIONS = [5, 6, 7, 8, 9] as const;

const MEDIA_SORT_VALUES = Object.keys(MEDIA_SORT_LABELS) as [
  MediaSort,
  ...MediaSort[],
];

const yearSchema = z.coerce
  .number()
  .int()
  .min(MEDIA_YEAR_MIN)
  .max(MEDIA_YEAR_MAX)
  .optional()
  .catch(undefined);

const discoverParamsSchema = z.object({
  sort: z.enum(MEDIA_SORT_VALUES).catch(DEFAULT_MEDIA_SORT),
  search: z
    .string()
    .trim()
    .min(SEARCH_QUERY_MIN_LENGTH)
    .max(SEARCH_QUERY_MAX_LENGTH)
    .optional()
    .catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
  yearFrom: yearSchema,
  yearTo: yearSchema,
  minRating: z.coerce.number().min(1).max(10).optional().catch(undefined),
});

export type DiscoverFilters = z.infer<typeof discoverParamsSchema>;

interface SearchParamsReader {
  get(name: string): string | null;
}

export function parseDiscoverParams(
  searchParams: SearchParamsReader,
): DiscoverFilters {
  return discoverParamsSchema.parse({
    sort: searchParams.get("sort") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    yearFrom: searchParams.get("yearFrom") ?? undefined,
    yearTo: searchParams.get("yearTo") ?? undefined,
    minRating: searchParams.get("minRating") ?? undefined,
  });
}

export function buildDiscoverParams(filters: DiscoverFilters) {
  return toSearchParams({
    sort: filters.sort === DEFAULT_MEDIA_SORT ? undefined : filters.sort,
    search: filters.search,
    page: filters.page === 1 ? undefined : filters.page,
    yearFrom: filters.yearFrom,
    yearTo: filters.yearTo,
    minRating: filters.minRating,
  });
}

export type ExtraFilters = Pick<
  DiscoverFilters,
  "yearFrom" | "yearTo" | "minRating"
>;

export function countExtraFilters({ yearFrom, yearTo, minRating }: ExtraFilters) {
  const hasYear = yearFrom !== undefined || yearTo !== undefined;
  return Number(hasYear) + Number(minRating !== undefined);
}
