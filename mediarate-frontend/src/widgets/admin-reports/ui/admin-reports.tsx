"use client";

import {
  AdminApi,
  AdminEmpty,
  AdminError,
  AdminListSkeleton,
  FilterSelect,
  REPORT_STATUS_LABELS,
  ReportCard,
  TARGET_TYPE_LABELS,
  useAdminParams,
} from "@/src/entities/admin";
import { ReportActions } from "@/src/features/moderate-reports";
import { Pagination } from "@/src/shared/components/pagination";
import { Typography } from "@/src/shared/components/typography";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";

export function AdminReports() {
  const { page, getOption, getPageHref, setFilter } = useAdminParams();
  const targetType = getOption("type", TARGET_TYPE_LABELS);
  const status = getOption("status", REPORT_STATUS_LABELS);

  const { data, error, isPlaceholderData } = useQuery(
    AdminApi.reportsQueryOptions({ page, targetType, status }),
  );

  return (
    <div className="flex flex-col gap-4">
      <Typography variant={"h2"}>All reports</Typography>

      <div className="flex flex-wrap gap-2">
        <FilterSelect
          label="Type"
          value={targetType}
          options={TARGET_TYPE_LABELS}
          allLabel="All types"
          onChange={(type) => setFilter({ type })}
        />
        <FilterSelect
          label="Status"
          value={status}
          options={REPORT_STATUS_LABELS}
          allLabel="All statuses"
          onChange={(next) => setFilter({ status: next })}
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
            {data.items.map((report) => (
              <li key={report.id}>
                <ReportCard
                  report={report}
                  showTarget
                  actions={<ReportActions report={report} />}
                />
              </li>
            ))}
          </ul>
        ) : (
          <AdminEmpty
            message="No reports"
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
