import { Schema } from "@/src/shared/api/lib/api-types";

export type Review = Schema<"ReviewResponseDto">;
export type ReviewWithMedia = Schema<"ReviewWithMediaResponseDto">;
export type ReviewWithMediaList = Schema<"ReviewWithMediaListResponseDto">;
export type ReviewList = Schema<"ReviewListResponseDto">;
export type MyReview = Schema<"MyReviewResponseDto">;
export type UpsertReviewBody = Schema<"UpsertReviewDto">;
