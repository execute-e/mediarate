import { Schema } from "../api/lib/api-types";
import { ROUTES } from "./routes";

export type ReportReason = Schema<"CreateReportDto">["reason"];
export type ReportTargetType = Schema<"CreateReportDto">["targetType"];

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  SPAM: "Spam",
  ABUSE: "Abuse or harassment",
  HATE: "Hate",
  NSFW: "NSFW content",
  SPOILER: "Unmarked spoiler",
  MISINFORMATION: "Misinformation",
  IMPERSONATION: "Impersonation",
  OTHER: "Something else",
};

// * every reason has its own section on the rules page
export const getRuleHref = (reason: ReportReason) =>
  `${ROUTES.docsRules()}#${reason.toLowerCase()}`;

export const APPEAL_TEXT_MIN_LENGTH = 10;
export const APPEAL_TEXT_MAX_LENGTH = 2000;
export const REPORT_COMMENT_MAX_LENGTH = 1000;
