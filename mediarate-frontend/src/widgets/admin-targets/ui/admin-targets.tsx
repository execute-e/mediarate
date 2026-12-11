"use client";

import {
  AdminApi,
  AdminEmpty,
  AdminError,
  AdminListSkeleton,
  AdminSection,
  ADMIN_SECTIONS,
  DEFAULT_TARGET_SORT,
  FilterSelect,
  REPORT_REASON_LABELS,
  SECTION_TITLES,
  TARGET_SORT_LABELS,
  useAdminParams,
} from "@/src/entities/admin";
import { MEDIA_TYPE_LABELS, MEDIA_TYPES } from "@/src/entities/media";
import { Pagination } from "@/src/shared/components/pagination";
import { Typography } from "@/src/shared/components/typography";
import { Input } from "@/src/shared/components/ui/input";
import { useDebouncedCallback } from "@/src/shared/hooks/use-debounced-callback";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { TargetRow } from "./target-row";

const MEDIA_TYPE_OPTIONS = Object.fromEntries(
  MEDIA_TYPES.map((type) => [type, MEDIA_TYPE_LABELS[type].plural]),
) as Record<keyof typeof MEDIA_TYPE_LABELS, string>;

export function AdminTargets({ section }: { section: AdminSection }) {
  const type = ADMIN_SECTIONS[section];
  const { page, getParam, getOption, getPageHref, setFilter } =
    useAdminParams();

  const sort = getOption("sort", TARGET_SORT_LABELS) ?? DEFAULT_TARGET_SORT;
  const search = getParam("search").trim().slice(0, 100);
  const reason = getOption("reason", REPORT_REASON_LABELS);
  const mediaType =
    type === "MEDIA" ? getOption("mediaType", MEDIA_TYPE_OPTIONS) : undefined;

  const { data, error, isPlaceholderData } = useQuery(
    AdminApi.targetsQueryOptions(type, {
      page,
      sort,
      search: search || undefined,
      reason,
      mediaType,
    }),
  );

  const setSearch = useDebouncedCallback((value: string) =>
    setFilter({ search: value.trim() }),
  );

  return (
    <div className="flex flex-col gap-4">
      <Typography variant={"h2"}>{SECTION_TITLES[section]}</Typography>

      <div className="flex flex-wrap gap-2">
        <Input
          type="search"
          aria-label="Search by title or username"
          placeholder="Title or username"
          maxLength={100}
          defaultValue={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-56"
        />
        <FilterSelect
          label="Sort by"
          value={sort}
          options={TARGET_SORT_LABELS}
          onChange={(next) =>
            setFilter({ sort: next === DEFAULT_TARGET_SORT ? null : next })
          }
        />
        <FilterSelect
          label="Reason"
          value={reason}
          options={REPORT_REASON_LABELS}
          allLabel="All reasons"
          onChange={(next) => setFilter({ reason: next })}
        />
        {type === "MEDIA" && (
          <FilterSelect
            label="Media type"
            value={mediaType}
            options={MEDIA_TYPE_OPTIONS}
            allLabel="All media"
            onChange={(next) => setFilter({ mediaType: next })}
          />
        )}
      </div>

      {!data && !error && <AdminListSkeleton />}
      {error && <AdminError error={error} />}

      {data &&
        (data.items.length > 0 ? (
          <ul
            className={cn(
              "flex flex-col gap-3 transition-opacity",
              isPlaceholderData && "opacity-50 delay-150",
            )}
          >
            {data.items.map((target) => (
              <li key={target.targetId}>
                <TargetRow type={type} target={target} sort={sort} />
              </li>
            ))}
          </ul>
        ) : (
          <AdminEmpty
            message="Nothing is waiting for review"
            page={page}
            firstPageHref={getPageHref(1)}
          />
        ))}

      {data && data.items.length > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          getHref={getPageHref}
        />
      )}
    </div>
  );
}
