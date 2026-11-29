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
    <Tabs value={activeType}>
      <TabsList>
        {Object.entries(MEDIA_TYPE_SLUGS).map(([slug, type]) => (
          <TabsTrigger key={slug} value={slug} asChild>
            <Link href={ROUTES.discoverByType(slug)}>
              {MEDIA_TYPE_LABELS[type].plural}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
