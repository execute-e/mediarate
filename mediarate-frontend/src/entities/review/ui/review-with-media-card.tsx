import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import { ComponentProps } from "react";
import { isUnoptimizedImage } from "@/src/entities/media";
import { ReviewWithMedia } from "../model/types";
import { ReviewCard } from "./review-card";

interface ReviewWithMediaCardProps extends Omit<
  ComponentProps<typeof ReviewCard>,
  "review"
> {
  review: ReviewWithMedia;
}

// * a review shown outside its media page: poster + title link to the media
export function ReviewWithMediaCard({
  review,
  ...cardProps
}: ReviewWithMediaCardProps) {
  const mediaHref = ROUTES.media(review.media.id);

  return (
    <div className="flex gap-3">
      <Link
        href={mediaHref}
        className="relative aspect-2/3 w-16 shrink-0 self-start overflow-hidden rounded-md border bg-muted sm:w-20"
      >
        {review.media.imageUrl && (
          <Image
            src={review.media.imageUrl}
            unoptimized={isUnoptimizedImage(review.media.imageUrl)}
            alt={review.media.title}
            fill
            sizes="80px"
            className="object-cover"
          />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Link href={mediaHref} className="truncate font-medium hover:underline">
          {review.media.title}
        </Link>
        <ReviewCard review={review} {...cardProps} />
      </div>
    </div>
  );
}
