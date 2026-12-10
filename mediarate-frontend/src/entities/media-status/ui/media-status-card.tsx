import { isUnoptimizedImage } from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import { MEDIA_STATUS_LABELS } from "../const/media-status-const";
import { MediaStatusWithMedia } from "../model/types";
import { MediaStatusIcon } from "./media-status-icon";

interface MediaStatusCardProps {
  item: MediaStatusWithMedia;
  // * the status is the same for the whole list when it is filtered, no need to repeat it
  showStatus?: boolean;
}

export function MediaStatusCard({
  item,
  showStatus = true,
}: MediaStatusCardProps) {
  const { media } = item;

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
            // * text-transparent: while the cover loads (or fails) the browser draws the alt text
            // * over the poster, which looks like the title is overlapping it
            className="object-cover text-transparent transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-110"
          />
        )}
        {showStatus && (
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
            <MediaStatusIcon status={item.status} className="size-3.5" />
            {MEDIA_STATUS_LABELS[item.status]}
          </span>
        )}
      </div>
      <span className="link-underline line-clamp-2 w-fit text-sm font-medium">
        {media.title}
      </span>
    </Link>
  );
}
