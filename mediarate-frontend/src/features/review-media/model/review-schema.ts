import {
  REVIEW_CONTENT_MAX_LENGTH,
  REVIEW_RATING_MAX,
  REVIEW_RATING_MIN,
  REVIEW_TITLE_MAX_LENGTH,
  UpsertReviewBody,
} from "@/src/entities/review";
import z from "zod";

export const reviewSchema = z
  .object({
    rating: z
      .number({ error: "Pick a rating" })
      .int()
      .min(REVIEW_RATING_MIN)
      .max(REVIEW_RATING_MAX),
    title: z
      .string()
      .trim()
      .max(REVIEW_TITLE_MAX_LENGTH, `At most ${REVIEW_TITLE_MAX_LENGTH} characters`),
    content: z
      .string()
      .trim()
      .max(
        REVIEW_CONTENT_MAX_LENGTH,
        `At most ${REVIEW_CONTENT_MAX_LENGTH} characters`,
      ),
  })
  // * same rule as on the backend: a title only makes sense with text
  .refine((v) => !v.title || v.content, {
    message: "Add some text to go with the title",
    path: ["content"],
  });

export type ReviewFormInput = z.input<typeof reviewSchema>;
export type ReviewFormValues = z.output<typeof reviewSchema>;

export function toUpsertReviewBody(values: ReviewFormValues): UpsertReviewBody {
  return {
    rating: values.rating,
    title: values.title || undefined,
    content: values.content || undefined,
  };
}
