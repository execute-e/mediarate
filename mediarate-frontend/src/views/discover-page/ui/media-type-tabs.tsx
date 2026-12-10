"use client";

import {
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SLUGS,
  MediaTypeSlug,
} from "@/src/entities/media";
import { Tabs, TabsList, TabsTrigger } from "@/src/shared/components/ui/tabs";
import { ROUTES } from "@/src/shared/const/routes";
import Link from "next/link";

interface MediaTypeTabsProps {
  activeType: MediaTypeSlug;
}

export function MediaTypeTabs({ activeType }: MediaTypeTabsProps) {
  return (
    <Tabs value={activeType} className="w-full sm:w-auto">
      {/* * five types don't fit in one row on a phone: three on top, two below */}
      <TabsList className="w-full flex-wrap gap-y-0.5 group-data-horizontal/tabs:h-auto sm:w-fit">
        {Object.entries(MEDIA_TYPE_SLUGS).map(([slug, type]) => (
          <TabsTrigger
            key={slug}
            value={slug}
            className="h-7 basis-[30%] sm:basis-auto"
            asChild
          >
            <Link href={ROUTES.discoverByType(slug)}>
              {MEDIA_TYPE_LABELS[type].plural}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
