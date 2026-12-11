import { Schema } from "./api-types";
import { ApiError } from "./api-error";

export const ACCOUNT_BANNED_CODE = "ACCOUNT_BANNED";
export const CONTENT_BLOCKED_CODE = "CONTENT_BLOCKED";

export interface BanInfo {
  reason: Schema<"CreateReportDto">["reason"] | null;
  appealStatus: "PENDING" | "REJECTED" | null;
}

export function hasErrorCode(error: unknown, code: string) {
  return error instanceof ApiError && error.data.code === code;
}

// * what login, email confirmation and password reset answer to a banned user
export function getBanInfo(error: unknown): BanInfo | null {
  if (!(error instanceof ApiError) || !hasErrorCode(error, ACCOUNT_BANNED_CODE)) {
    return null;
  }

  return {
    reason: (error.data.reason as BanInfo["reason"]) ?? null,
    appealStatus: (error.data.appealStatus as BanInfo["appealStatus"]) ?? null,
  };
}
