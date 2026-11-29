"use client";

import { ReviewCard, useLatestReviews } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import Image from "next/image";
import Link from "next/link";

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
              <div key={review.id} className="flex gap-3">
                <Link
                  href={ROUTES.media(review.media.id)}
                  className="relative aspect-2/3 w-16 shrink-0 self-start overflow-hidden rounded-md border bg-muted sm:w-20"
                >
                  {review.media.imageUrl && (
                    <Image
                      src={review.media.imageUrl}
                      alt={review.media.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Link
                    href={ROUTES.media(review.media.id)}
                    className="truncate font-medium hover:underline"
                  >
                    {review.media.title}
                  </Link>
                  <ReviewCard
                    review={review}
                    avatar={<UserAvatar userData={review.user} size="sm" />}
                    clampContent
                  />
                </div>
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
