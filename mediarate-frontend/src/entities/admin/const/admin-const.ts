import {
  AppealStatus,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  TargetSort,
} from "../model/types";

export const ADMIN_PAGE_SIZE = 20;

// * lastHour and lastDay shrink as time passes, and no event announces that
export const ADMIN_REFETCH_INTERVAL = 30 * 1000;

// * the url segment of each target type: /admin/reports/profiles
export const ADMIN_SECTIONS = {
  media: "MEDIA",
  reviews: "REVIEW",
  lists: "LIST",
  profiles: "USER",
} as const satisfies Record<string, ReportTargetType>;

export type AdminSection = keyof typeof ADMIN_SECTIONS;

export function isAdminSection(value: string): value is AdminSection {
  return Object.hasOwn(ADMIN_SECTIONS, value);
}

export const TARGET_TYPE_TO_SECTION: Record<ReportTargetType, AdminSection> = {
  MEDIA: "media",
  REVIEW: "reviews",
  LIST: "lists",
  USER: "profiles",
};

export const TARGET_TYPE_LABELS: Record<ReportTargetType, string> = {
  MEDIA: "Media",
  REVIEW: "Review",
  LIST: "List",
  USER: "Profile",
};

export const SECTION_TITLES: Record<AdminSection, string> = {
  media: "Media",
  reviews: "Reviews",
  lists: "Lists",
  profiles: "Profiles",
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SPAM: "Spam",
  ABUSE: "Abuse",
  HATE: "Hate",
  NSFW: "NSFW",
  SPOILER: "Spoiler",
  MISINFORMATION: "Misinformation",
  IMPERSONATION: "Impersonation",
  OTHER: "Other",
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

export const APPEAL_STATUS_LABELS: Record<AppealStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const TARGET_SORT_LABELS: Record<TargetSort, string> = {
  day: "Last 24 hours",
  hour: "Last hour",
  total: "All pending",
  newest: "Newest report",
};

export const DEFAULT_TARGET_SORT: TargetSort = "day";
