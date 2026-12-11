"use client";

import { ReviewWithMediaCard, useUserReviews } from "@/src/entities/review";
import { AdminDeleteReviewButton } from "@/src/features/moderate-review";
import { ReactionButtons } from "@/src/features/react-to-content";
import { ReportButton } from "@/src/features/report";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";

interface UserReviewsProps {
  username: string;
}

export function UserReviews({ username }: UserReviewsProps) {
  const {
    reviews,
    total,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useUserReviews(username);

  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <div className="flex items-baseline gap-2">
        <Typography variant={"h3"}>Reviews</Typography>
        {total !== undefined && total > 0 && (
          <Typography variant={"muted"}>{total}</Typography>
        )}
      </div>

      {isLoading && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {reviews &&
        (reviews.length > 0 ? (
          reviews.map((review) => (
            <ReviewWithMediaCard
              key={review.id}
              review={review}
              showAuthor={false}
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
            />
          ))
        ) : (
          <Typography variant={"muted"}>No reviews yet</Typography>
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
    </section>
  );
}
