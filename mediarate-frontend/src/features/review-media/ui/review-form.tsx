"use client";

import { Review } from "@/src/entities/review";
import { Button } from "@/src/shared/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/src/shared/components/ui/field";
import { Input } from "@/src/shared/components/ui/input";
import { Textarea } from "@/src/shared/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useUpsertReview } from "../hooks/useUpsertReview";
import {
  ReviewFormInput,
  reviewSchema,
  ReviewFormValues,
  toUpsertReviewBody,
} from "../model/review-schema";
import { RatingPicker } from "./rating-picker";

interface ReviewFormProps {
  mediaId: string;
  review?: Review | null;
  onSaved?: () => void;
  onCancel?: () => void;
}

export function ReviewForm({
  mediaId,
  review,
  onSaved,
  onCancel,
}: ReviewFormProps) {
  const { mutate, isPending } = useUpsertReview(mediaId);
  const form = useForm<ReviewFormInput, unknown, ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: review?.rating,
      title: review?.title ?? "",
      content: review?.content ?? "",
    },
  });

  const onSubmit = (values: ReviewFormValues) => {
    mutate(toUpsertReviewBody(values), { onSuccess: () => onSaved?.() });
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4 rounded-lg border p-4"
    >
      <FieldGroup>
        <Controller
          name="rating"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="review-rating">Your rating</FieldLabel>
              <RatingPicker
                id="review-rating"
                value={field.value}
                onChange={field.onChange}
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="review-title">Title</FieldLabel>
              <Input
                {...field}
                id="review-title"
                placeholder="Optional"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="review-content">Review</FieldLabel>
              <Textarea
                {...field}
                id="review-content"
                rows={5}
                placeholder="What did you think? (optional)"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Leave empty to just rate without a written review
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {review ? "Save changes" : "Submit"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
