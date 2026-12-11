"use client";

import {
  AdminApi,
  AdminEmpty,
  AdminError,
  AdminListSkeleton,
  APPEAL_STATUS_LABELS,
  FilterSelect,
  useAdminParams,
} from "@/src/entities/admin";
import { Pagination } from "@/src/shared/components/pagination";
import { Typography } from "@/src/shared/components/typography";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AppealCard } from "./appeal-card";

const STATUS_OPTIONS = { ...APPEAL_STATUS_LABELS, ALL_STATUSES: "All statuses" };

export function AdminAppeals() {
  const { page, getOption, getPageHref, setFilter } = useAdminParams();
  // * what still needs a decision comes first, so that's the default
  const selected = getOption("status", STATUS_OPTIONS) ?? "PENDING";

  const { data, error, isPlaceholderData } = useQuery(
    AdminApi.appealsQueryOptions({
      page,
      status: selected === "ALL_STATUSES" ? undefined : selected,
    }),
  );

  return (
    <div className="flex flex-col gap-4">
      <Typography variant={"h2"}>Appeals</Typography>

      <div className="flex">
        <FilterSelect
          label="Status"
          value={selected}
          options={STATUS_OPTIONS}
          onChange={(status) =>
            setFilter({ status: status === "PENDING" ? null : status })
          }
        />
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
            {data.items.map((appeal) => (
              <li key={appeal.id}>
                <AppealCard appeal={appeal} />
              </li>
            ))}
          </ul>
        ) : (
          <AdminEmpty
            message="No appeals"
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
