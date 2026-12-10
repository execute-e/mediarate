import { RatingValue } from "@/src/shared/components/rating-value";
import {
  ExternalMedia,
  formatRating,
  getReleaseYear,
  isUnoptimizedImage,
} from "@/src/entities/media";
import { cn } from "cn";
import { Loader2 } from "lucide-react";
import Image from "next/image";

interface ExternalMediaItemProps {
  media: ExternalMedia;
  isAdding: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export function ExternalMediaItem({
  media,
  isAdding,
  disabled,
  onSelect,
}: ExternalMediaItemProps) {
  const year = getReleaseYear(media.releaseDate);
  const rating = formatRating(media.externalRating);

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left",
        "hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
        isAdding && "disabled:opacity-100",
      )}
    >
      <div className="relative h-15 w-10 shrink-0 overflow-hidden rounded bg-muted">
        {media.imageUrl && (
          <Image
            src={media.imageUrl}
            unoptimized={isUnoptimizedImage(media.imageUrl)}
            alt={media.title}
            fill
            sizes="40px"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{media.title}</span>
        <span className="text-xs text-muted-foreground">
          {year}
          {year && rating && " · "}
          {rating && <RatingValue value={rating} />}
        </span>
      </div>
      {isAdding && <Loader2 className="size-4 shrink-0 animate-spin" />}
    </button>
  );
}
