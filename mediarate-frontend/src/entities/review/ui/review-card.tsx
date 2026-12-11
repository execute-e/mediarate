"use client";

import { RatingValue } from "@/src/shared/components/rating-value";
import { Typography } from "@/src/shared/components/typography";
import { ROUTES } from "@/src/shared/const/routes";
import { useIsHydrated } from "@/src/shared/lib/hooks/use-is-hydrated";
import { cn } from "cn";
import Link from "next/link";
import { ReactNode } from "react";
import { REVIEW_RATING_MAX } from "../const/review-const";
import { formatReviewDate, isReviewEdited } from "../lib/format";
import { Review } from "../model/types";

interface ReviewCardProps {
  review: Review;
  // * a slot, because entities can't import each other (UserAvatar lives in entities/user)
  avatar?: ReactNode;
  actions?: ReactNode;
  // * feeds show a preview, the media page shows the full text
  clampContent?: boolean;
  // * on a profile every review has the same author, no need to repeat it
  showAuthor?: boolean;
  className?: string;
}

export function ReviewCard({
  review,
  avatar,
  actions,
  clampContent = false,
  showAuthor = true,
  className,
}: ReviewCardProps) {
  const { user } = review;
  const isHydrated = useIsHydrated();

  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4",
        className,
      )}
    >
      <header className="flex items-center gap-3">
        {showAuthor && avatar}
        <div className="flex min-w-0 flex-1 flex-col">
          {showAuthor && (
            <Link
              href={ROUTES.profile(user.username)}
              className="truncate text-sm font-medium hover:underline"
            >
              {user.displayName}
            </Link>
          )}
          <span className="text-xs text-muted-foreground">
            <time dateTime={review.createdAt}>
              {formatReviewDate(review.createdAt, { utc: !isHydrated })}
            </time>
            {isReviewEdited(review) && " · edited"}
          </span>
        </div>
        <span className="shrink-0 font-semibold">
          <RatingValue value={review.rating} />
          <span className="text-xs font-normal text-muted-foreground">
            /{REVIEW_RATING_MAX}
          </span>
        </span>
      </header>

      {/* * wrap-anywhere: a long word without spaces must not stick out of the card */}
      {review.title && (
        <Typography
          variant={"h4"}
          className={cn("wrap-anywhere", clampContent && "line-clamp-2")}
        >
          {review.title}
        </Typography>
      )}

      {review.content && (
        <Typography
          variant={"p"}
          className={cn(
            "whitespace-pre-line wrap-anywhere",
            clampContent && "line-clamp-4",
          )}
        >
          {review.content}
        </Typography>
      )}

      {/* * empty:hidden: an action that renders nothing (admin-only) must not leave a gap */}
      {actions && (
        <footer className="flex flex-wrap items-center gap-2 empty:hidden">
          {actions}
        </footer>
      )}
    </article>
  );
}
