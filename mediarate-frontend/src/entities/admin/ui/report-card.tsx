import { UserAvatar } from "@/src/entities/user";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import Link from "next/link";
import {
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  TARGET_TYPE_LABELS,
  TARGET_TYPE_TO_SECTION,
} from "../const/admin-const";
import { formatDateTime } from "../lib/format";
import { AdminReport } from "../model/types";

interface ReportCardProps {
  report: AdminReport;
  // * the flat list says what each report is about, the target page doesn't need to
  showTarget?: boolean;
  actions?: React.ReactNode;
}

export function ReportCard({ report, showTarget, actions }: ReportCardProps) {
  const { reporter } = report;

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-2">
        {showTarget && (
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-xs tracking-widest text-muted-foreground uppercase">
              {TARGET_TYPE_LABELS[report.targetType]}
            </span>
            {report.targetTitle === null ? (
              <span className="text-muted-foreground">Deleted</span>
            ) : (
              <Link
                href={ROUTES.adminTarget(
                  TARGET_TYPE_TO_SECTION[report.targetType],
                  report.targetId,
                )}
                className="truncate font-medium underline-offset-4 hover:underline"
              >
                {report.targetTitle}
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
            {REPORT_REASON_LABELS[report.reason]}
          </span>
          <Link
            href={ROUTES.profile(reporter.username)}
            className="flex min-w-0 items-center gap-1.5 hover:underline"
          >
            <UserAvatar userData={reporter} size="sm" />
            <span className="truncate">@{reporter.username}</span>
          </Link>
          <time
            dateTime={report.createdAt}
            className="text-xs text-muted-foreground"
          >
            {formatDateTime(report.createdAt)}
          </time>
          {report.status !== "PENDING" && (
            <span
              className={cn(
                "ml-auto text-xs font-semibold",
                report.status === "ACCEPTED"
                  ? "text-destructive"
                  : "text-muted-foreground",
              )}
            >
              {REPORT_STATUS_LABELS[report.status]}
            </span>
          )}
        </div>

        {report.comment && (
          <p className="break-words whitespace-pre-line">{report.comment}</p>
        )}

        {actions}
      </CardContent>
    </Card>
  );
}
