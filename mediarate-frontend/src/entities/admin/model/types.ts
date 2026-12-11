import { Schema } from "@/src/shared/api/lib/api-types";

export type AdminReport = Schema<"AdminReportDto">;
export type AdminReportPage = Schema<"AdminReportListResponseDto">;
export type ReportedTarget = Schema<"ReportedTargetDto">;
export type ReportedTargetPage = Schema<"ReportedTargetListResponseDto">;
export type TargetSummary = Schema<"ReportTargetSummaryDto">;
export type TargetReportsPage = Schema<"AdminTargetReportsResponseDto">;
export type AdminAppeal = Schema<"AdminAppealDto">;
export type AdminAppealPage = Schema<"AdminAppealListResponseDto">;
export type ReportCounts = Schema<"ReportCountsDto">;

export type ReportTargetType = AdminReport["targetType"];
export type ReportReason = AdminReport["reason"];
export type ReportStatus = AdminReport["status"];
export type AppealStatus = AdminAppeal["status"];
export type TargetSort = "day" | "hour" | "total" | "newest";
export type TargetMediaType = NonNullable<TargetSummary["mediaType"]>;

export interface ReportsQuery {
  page: number;
  targetType?: ReportTargetType;
  status?: ReportStatus;
}

export interface TargetsQuery {
  page: number;
  sort: TargetSort;
  search?: string;
  reason?: ReportReason;
  mediaType?: TargetMediaType;
}

export interface AppealsQuery {
  page: number;
  status?: AppealStatus;
}

// * the payload of the "reports:changed" socket event
export interface ReportsChangedEvent {
  targetType: ReportTargetType;
  targetId: string;
  counts: ReportCounts;
}
