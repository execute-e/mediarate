"use client";

import { ReviewWithMediaCard, useLatestReviews } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import { AdminDeleteReviewButton } from "@/src/features/moderate-review";
import { ReactionButtons } from "@/src/features/react-to-content";
import { ReportButton } from "@/src/features/report";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";

const LATEST_REVIEWS_COUNT = 6;

export function LatestReviews() {
  const { data, isLoading, error } = useLatestReviews(LATEST_REVIEWS_COUNT);

  return (
    <section className="flex flex-col gap-4">
      <Typography variant={"h3"} className="flex items-center gap-3">
        <span aria-hidden className="h-5 w-1 rounded-full bg-primary" />
        Latest reviews
      </Typography>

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
            {data.map((review, i) => (
              <div
                key={review.id}
                className="reveal rounded-xl border bg-card p-3 transition-[transform,box-shadow] duration-300 ease-(--ease-out-expo) hover:-translate-y-0.5 hover:shadow-md"
                style={{ "--i": i } as React.CSSProperties}
              >
                <ReviewWithMediaCard
                  review={review}
                  avatar={<UserAvatar userData={review.user} size="sm" />}
                  actions={
                    <>
                      {review.content && (
                        <ReactionButtons
                          target="review"
                          item={review}
                          ownerUsername={review.user.username}
                        />
                      )}
                      <ReportButton
                        targetType="REVIEW"
                        targetId={review.id}
                        ownerUsername={review.user.username}
                      />
                      <AdminDeleteReviewButton
                        mediaId={review.media.id}
                        reviewId={review.id}
                        authorUsername={review.user.username}
                      />
                    </>
                  }
                  clampContent
                />
              </div>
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
