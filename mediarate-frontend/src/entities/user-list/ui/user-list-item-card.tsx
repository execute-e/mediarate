import { isUnoptimizedImage } from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import { UserListItem } from "../model/types";

interface UserListItemCardProps {
  item: UserListItem;
  // * a control drawn over the poster, e.g. "remove from this list"
  action?: React.ReactNode;
}

export function UserListItemCard({ item, action }: UserListItemCardProps) {
  const { media } = item;

  return (
    <div className="relative">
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
              className="object-cover text-transparent transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-110"
            />
          )}
        </div>
        <span className="link-underline line-clamp-2 w-fit text-sm font-medium">
          {media.title}
        </span>
      </Link>
      {/* * outside the link: a button inside it would also open the media */}
      {action && <div className="absolute top-2 right-2">{action}</div>}
    </div>
  );
}
