import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { cn } from "cn";
import { Media } from "../model/types";
import { MediaCard } from "./media-card";

const GRID_CLASS_NAME =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

interface MediaGridProps {
  items: Media[];
  className?: string;
}

export function MediaGrid({ items, className }: MediaGridProps) {
  return (
    <div className={cn(GRID_CLASS_NAME, className)}>
      {items.map((media) => (
        <MediaCard key={media.id} media={media} />
      ))}
    </div>
  );
}

interface MediaGridSkeletonProps {
  count?: number;
}

export function MediaGridSkeleton({ count = 10 }: MediaGridSkeletonProps) {
  return (
    <div className={GRID_CLASS_NAME}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="aspect-2/3 w-full" />
      ))}
    </div>
  );
}
