"use client";

import { ReviewWithMediaCard, useLatestReviews } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import { AdminDeleteReviewButton } from "@/src/features/moderate-review";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";

const LATEST_REVIEWS_COUNT = 6;

export function LatestReviews() {
  const { data, isLoading, error } = useLatestReviews(LATEST_REVIEWS_COUNT);

  return (
    <section className="flex flex-col gap-4">
      <Typography variant={"h3"}>Latest reviews</Typography>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      )}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {data &&
        (data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((review) => (
              <ReviewWithMediaCard
                key={review.id}
                review={review}
                avatar={<UserAvatar userData={review.user} size="sm" />}
                actions={
                  <AdminDeleteReviewButton
                    mediaId={review.media.id}
                    reviewId={review.id}
                    authorUsername={review.user.username}
                  />
                }
                clampContent
              />
            ))}
          </div>
        ) : (
          <Typography variant={"muted"}>
            No reviews yet. Open any movie and be the first to write one.
          </Typography>
        ))}
    </section>
  );
}
