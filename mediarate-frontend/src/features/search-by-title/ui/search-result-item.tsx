import { RatingValue } from "@/src/shared/components/rating-value";
import {
  formatRating,
  getReleaseYear,
  isUnoptimizedImage,
  Media,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";

interface SearchResultItemProps {
  media: Media;
  onSelect: () => void;
}

export function SearchResultItem({ media, onSelect }: SearchResultItemProps) {
  const year = getReleaseYear(media.releaseDate);
  const rating = formatRating(media.averageRating);

  return (
    <Link
      href={ROUTES.media(media.id)}
      onClick={onSelect}
      className="flex items-center gap-3 px-3 py-2 hover:bg-accent hover:text-accent-foreground"
    >
      <div className="relative h-12 w-8 shrink-0 overflow-hidden rounded bg-muted">
        {media.imageUrl && (
          <Image
            src={media.imageUrl}
            unoptimized={isUnoptimizedImage(media.imageUrl)}
            alt={media.title}
            fill
            sizes="32px"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{media.title}</span>
        <span className="text-xs text-muted-foreground">
          {year}
          {year && rating && " · "}
          {rating && <RatingValue value={rating} />}
        </span>
      </div>
    </Link>
  );
}
