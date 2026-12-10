import { RatingValue } from "@/src/shared/components/rating-value";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import {
  formatRating,
  getReleaseYear,
  isUnoptimizedImage,
} from "../lib/format";
import { Media } from "../model/types";

interface MediaCardProps {
  media: Media;
}

export function MediaCard({ media }: MediaCardProps) {
  const year = getReleaseYear(media.releaseDate);
  const rating = formatRating(media.averageRating);

  return (
    <Link
      href={ROUTES.media(media.id)}
      className="group flex flex-col gap-2 outline-none"
    >
      <div className="relative aspect-2/3 w-full overflow-hidden rounded-lg border border-border bg-muted transition-[transform,box-shadow] duration-500 ease-(--ease-out-expo) group-hover:-translate-y-1.5 group-hover:shadow-xl group-hover:shadow-foreground/15 group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
        {/* * behind the cover: visible while it loads, fails or is missing */}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center p-3 text-center text-sm text-muted-foreground"
        >
          {media.title}
        </span>
        {media.imageUrl && (
          <Image
            src={media.imageUrl}
            unoptimized={isUnoptimizedImage(media.imageUrl)}
            alt={media.title}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
            // * text-transparent: the browser draws the alt text in the corner while the cover loads
            className="object-cover text-transparent transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-110"
          />
        )}
        {/* * the rating slides in over the poster on hover */}
        {rating && (
          <span className="absolute top-2 left-2 translate-y-1 rounded-full bg-background/95 px-2 py-0.5 text-xs font-semibold text-foreground opacity-0 shadow-sm transition-[translate,opacity] duration-300 ease-(--ease-out-expo) group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
            <RatingValue value={rating} />
          </span>
        )}
      </div>
      <div className="flex flex-col">
        <span className="link-underline line-clamp-2 w-fit text-sm font-medium">
          {media.title}
        </span>
        <span className="text-xs text-muted-foreground">
          {year}
          {year && rating && " · "}
          {rating && <RatingValue value={rating} />}
        </span>
      </div>
    </Link>
  );
}
