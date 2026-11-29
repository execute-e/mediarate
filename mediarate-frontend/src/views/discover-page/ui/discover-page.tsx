import { MediaGridSkeleton, MediaTypeSlug } from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { MediaCatalog } from "@/src/widgets/media-catalog";
import { Suspense } from "react";
import { MediaTypeTabs } from "./media-type-tabs";

interface DiscoverPageProps {
  type: MediaTypeSlug;
}

export function DiscoverPage({ type }: DiscoverPageProps) {
  return (
    <div className="mt-5 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Typography variant={"h2"}>Discover</Typography>
        <MediaTypeTabs activeType={type} />
      </div>

      <Suspense fallback={<MediaGridSkeleton />}>
        <MediaCatalog type={type} />
      </Suspense>
    </div>
  );
}
