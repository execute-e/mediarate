"use client";

import {
  ADMIN_SECTIONS,
  AdminApi,
  AdminError,
  AdminSection,
  SECTION_TITLES,
} from "@/src/entities/admin";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ROUTES } from "@/src/shared/const/routes";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { TargetReports } from "./target-reports";
import { TargetSummaryCard } from "./target-summary-card";

export function AdminTargetDetail({
  section,
  id,
}: {
  section: AdminSection;
  id: string;
}) {
  const type = ADMIN_SECTIONS[section];
  const { data, error } = useQuery(AdminApi.summaryQueryOptions(type, id));
  const isGone = error instanceof ApiError && error.status === 404;

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={ROUTES.adminSection(section)}
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {SECTION_TITLES[section]}
      </Link>

      {isGone ? (
        <Typography variant={"p"} className="text-muted-foreground">
          This content no longer exists.
        </Typography>
      ) : (
        <>
          {data ? (
            <TargetSummaryCard summary={data} />
          ) : error ? (
            <AdminError error={error} />
          ) : (
            <Skeleton className="h-64 rounded-xl" />
          )}
          <TargetReports type={type} id={id} />
        </>
      )}
    </div>
  );
}
