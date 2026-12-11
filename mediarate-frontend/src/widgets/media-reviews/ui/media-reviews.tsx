"use client";

import { ReviewCard, useMediaReviews } from "@/src/entities/review";
import { useSession } from "@/src/entities/session";
import { UserAvatar } from "@/src/entities/user";
import { AdminDeleteReviewButton } from "@/src/features/moderate-review";
import { ReactionButtons } from "@/src/features/react-to-content";
import { ReportButton } from "@/src/features/report";
import { MyReview } from "@/src/features/review-media";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";

interface MediaReviewsProps {
  mediaId: string;
}

export function MediaReviews({ mediaId }: MediaReviewsProps) {
  const session = useSession();
  const {
    reviews,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMediaReviews(mediaId);

  // * my own review is already shown above in MyReview
  const otherReviews = reviews?.filter(
    (review) => review.user.username !== session?.username,
  );

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Typography variant={"h3"} className="flex items-center gap-3">
          <span aria-hidden className="h-5 w-1 rounded-full bg-primary" />
          Your review
        </Typography>
        <MyReview
          mediaId={mediaId}
          reactions={(review) =>
            review.content && (
              <ReactionButtons
                target="review"
                item={review}
                ownerUsername={review.user.username}
              />
            )
          }
        />
      </div>

      <div className="flex flex-col gap-3">
        <Typography variant={"h3"} className="flex items-center gap-3">
          <span aria-hidden className="h-5 w-1 rounded-full bg-primary" />
          Reviews
        </Typography>

        {isLoading && <Skeleton className="h-32 w-full" />}

        {error && (
          <Typography variant={"p"} className="text-destructive">
            {capitalize(error.message)}
          </Typography>
        )}

        {otherReviews &&
          (otherReviews.length > 0 ? (
            otherReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                avatar={<UserAvatar userData={review.user} />}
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
                      mediaId={mediaId}
                      reviewId={review.id}
                      authorUsername={review.user.username}
                    />
                  </>
                }
              />
            ))
          ) : (
            <Typography variant={"muted"}>No written reviews yet</Typography>
          ))}

        {hasNextPage && (
          <Button
            variant="outline"
            className="self-center"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading..." : "Show more"}
          </Button>
        )}
      </div>
    </section>
  );
}
