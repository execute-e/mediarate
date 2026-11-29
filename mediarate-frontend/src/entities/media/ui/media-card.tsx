import { RatingValue } from "@/src/shared/components/rating-value";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import { formatRating, getReleaseYear } from "../lib/format";
import { Media } from "../model/types";

interface MediaCardProps {
  media: Media;
}

export function MediaCard({ media }: MediaCardProps) {
  const year = getReleaseYear(media.releaseDate);
  const rating = formatRating(media.averageRating);

  return (
    <Link href={ROUTES.media(media.id)} className="group flex flex-col gap-2">
      <div className="relative aspect-2/3 w-full overflow-hidden rounded-md border border-border bg-muted">
        {media.imageUrl && (
          <Image
            src={media.imageUrl}
            alt={media.title}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-col">
        <span className="line-clamp-2 text-sm font-medium group-hover:underline">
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
