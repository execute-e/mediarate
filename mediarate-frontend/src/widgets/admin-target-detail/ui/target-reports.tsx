"use client";

import {
  AdminApi,
  AdminError,
  AdminListSkeleton,
  ReportCard,
  ReportTargetType,
} from "@/src/entities/admin";
import {
  RejectAllButton,
  ReportActions,
} from "@/src/features/moderate-reports";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

export function TargetReports({
  type,
  id,
}: {
  type: ReportTargetType;
  id: string;
}) {
  const {
    data,
    error,
    hasNextPage,
    isFetching,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteQuery(AdminApi.targetReportsInfiniteQueryOptions(type, id));
  const sentinelRef = useRef<HTMLDivElement>(null);

  // * after a failure only the button retries, otherwise it would loop
  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !canLoadMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "300px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const reports = data?.pages.flatMap((page) => page.items);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Typography variant={"h4"}>Pending reports</Typography>
        {!!reports && reports.length > 1 && (
          <RejectAllButton type={type} id={id} />
        )}
      </div>

      {!data && !error && <AdminListSkeleton />}
      {error && <AdminError error={error} />}

      {reports?.length === 0 && (
        <Typography variant={"p"} className="text-muted-foreground">
          No pending reports
        </Typography>
      )}

      <ul className="flex flex-col gap-3">
        {reports?.map((report) => (
          <li key={report.id}>
            <ReportCard
              report={report}
              actions={<ReportActions report={report} />}
            />
          </li>
        ))}
      </ul>

      {hasNextPage && (
        <div ref={sentinelRef} className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => fetchNextPage()}
          >
            {isFetching ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}
    </section>
  );
}
