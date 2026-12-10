"use client";

import {
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_TO_SLUG,
  MediaCard,
  MediaType,
  useMediaList,
} from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const SHELF_SIZE = 12;

const SHELF_ITEM_CLASS = "w-32 shrink-0 snap-start sm:w-40";

interface MediaShelfProps {
  type: MediaType;
}

export function MediaShelf({ type }: MediaShelfProps) {
  const { data, isLoading, error } = useMediaList({
    type,
    sort: "rating",
    limit: SHELF_SIZE,
  });
  const discoverHref = ROUTES.discoverByType(MEDIA_TYPE_TO_SLUG[type]);
  const label = MEDIA_TYPE_LABELS[type].pluralLower;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <Typography variant={"h3"} className="flex items-center gap-3">
          <span aria-hidden className="h-5 w-1 rounded-full bg-primary" />
          Top rated {label}
        </Typography>
        <Link
          href={discoverHref}
          className="group flex shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          See all
          <ArrowRight className="size-4 transition-transform duration-300 ease-(--ease-out-expo) group-hover:translate-x-1" />
        </Link>
      </div>

      {isLoading && (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className={`aspect-2/3 ${SHELF_ITEM_CLASS}`} />
          ))}
        </div>
      )}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {data &&
        (data.items.length > 0 ? (
          // * one horizontally scrollable row, snapping card by card
          <div className="-mx-1 flex snap-x gap-4 overflow-x-auto overflow-y-hidden px-1 pt-2 pb-4">
            {data.items.map((media, i) => (
              <div
                key={media.id}
                className={`reveal ${SHELF_ITEM_CLASS}`}
                style={{ "--i": i } as React.CSSProperties}
              >
                <MediaCard media={media} />
              </div>
            ))}
          </div>
        ) : (
          <Typography variant={"muted"}>
            Nothing here yet.{" "}
            <Link href={discoverHref} className="text-foreground underline">
              Suggest the first one
            </Link>
          </Typography>
        ))}
    </section>
  );
}
