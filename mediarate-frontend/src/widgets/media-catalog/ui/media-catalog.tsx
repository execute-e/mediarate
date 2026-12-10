"use client";

import {
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SLUGS,
  MediaGrid,
  MediaGridSkeleton,
  MediaTypeSlug,
  useMediaList,
} from "@/src/entities/media";
import {
  countExtraFilters,
  FiltersSheet,
  MediaSearchInput,
  SortSelect,
  useDiscoverFilters,
} from "@/src/features/media-filters";
import { SuggestMediaDialog } from "@/src/features/suggest-media";
import { Pagination } from "@/src/shared/components/pagination";
import { Typography } from "@/src/shared/components/typography";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { cn } from "cn";
import Link from "next/link";

interface MediaCatalogProps {
  type: MediaTypeSlug;
}

export function MediaCatalog({ type }: MediaCatalogProps) {
  const mediaType = MEDIA_TYPE_SLUGS[type];
  const { filters, setFilters, getHref } = useDiscoverFilters();
  const { data, isLoading, isPlaceholderData, error } = useMediaList({
    type: mediaType,
    ...filters,
  });

  // * e.g. an old link with ?page=10 after items were filtered out
  const isPageOutOfRange = !!data && data.total > 0 && data.items.length === 0;

  const isFiltered = !!filters.search || countExtraFilters(filters) > 0;

  const emptyText = isFiltered
    ? "Nothing found"
    : `No ${MEDIA_TYPE_LABELS[mediaType].pluralLower} yet`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <MediaSearchInput
          value={filters.search}
          onChange={(search) => setFilters({ search }, { replace: true })}
        />
        <SortSelect
          value={filters.sort}
          onChange={(sort) => setFilters({ sort })}
        />
        <FiltersSheet value={filters} onApply={setFilters} />
        {/* * a full-width button on a phone, at the right end of the row otherwise */}
        <div className="w-full *:w-full sm:ml-auto sm:w-auto">
          <SuggestMediaDialog type={mediaType} initialQuery={filters.search} />
        </div>
      </div>

      {isLoading && <MediaGridSkeleton />}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {data &&
        (data.items.length > 0 ? (
          <MediaGrid
            items={data.items}
            className={cn(
              "transition-opacity",
              isPlaceholderData && "opacity-50 delay-150",
            )}
          />
        ) : isPageOutOfRange ? (
          <Typography variant={"p"} className="text-muted-foreground">
            {"This page doesn't exist. "}
            <Link
              href={getHref({ page: 1 })}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Go to the first page
            </Link>
          </Typography>
        ) : (
          <Typography variant={"p"} className="text-muted-foreground">
            {emptyText}
          </Typography>
        ))}

      {data && !isPageOutOfRange && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          getHref={(page) => getHref({ page })}
        />
      )}
    </div>
  );
}
