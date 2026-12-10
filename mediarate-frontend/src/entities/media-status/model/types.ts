import { Schema } from "@/src/shared/api/lib/api-types";

export type MediaStatusType = Schema<"MediaStatusResponseDto">["status"];
export type MediaStatus = Schema<"MediaStatusResponseDto">;
export type MyMediaStatus = Schema<"MyMediaStatusResponseDto">;
export type MediaStatusWithMedia = Schema<"MediaStatusWithMediaResponseDto">;
export type MediaStatusWithMediaList =
  Schema<"MediaStatusWithMediaListResponseDto">;
