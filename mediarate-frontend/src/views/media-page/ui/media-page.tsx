"use client";

import {
  formatRating,
  getReleaseYear,
  isNotFoundError,
  isUnoptimizedImage,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_TO_SLUG,
  useMediaDetails,
} from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaStatusSelect } from "@/src/features/set-media-status";
import { AddToListButton } from "@/src/features/add-to-list";
import { MediaReviews } from "@/src/widgets/media-reviews";
import { RatingStat } from "./rating-stat";

interface MediaPageProps {
  id: string;
}

export function MediaPage({ id }: MediaPageProps) {
  const { data, isLoading, error } = useMediaDetails(id);

  if (isNotFoundError(error)) notFound();

  return (
    <div className="mt-5">
      {isLoading && <MediaPageSkeleton />}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {data && (
        <div className="flex flex-col gap-6">
          <Link
            href={ROUTES.discoverByType(MEDIA_TYPE_TO_SLUG[data.type])}
            className="group flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4 transition-transform duration-300 ease-(--ease-out-expo) group-hover:-translate-x-1" />
            {MEDIA_TYPE_LABELS[data.type].plural}
          </Link>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
            <div className="reveal relative aspect-2/3 w-40 shrink-0 self-start overflow-hidden rounded-xl border border-border bg-muted shadow-xl shadow-foreground/10 sm:w-64">
              {data.imageUrl && (
                <Image
                  src={data.imageUrl}
                  unoptimized={isUnoptimizedImage(data.imageUrl)}
                  alt={data.title}
                  fill
                  sizes="(min-width: 640px) 256px, 160px"
                  loading="eager"
                  className="object-cover"
                />
              )}
            </div>

            <div className="reveal flex flex-col gap-5 [--i:2]">
              <div className="flex flex-col gap-1">
                <Typography variant={"h2"}>{data.title}</Typography>
                <Typography variant={"muted"}>
                  {[
                    getReleaseYear(data.releaseDate),
                    MEDIA_TYPE_LABELS[data.type].singular,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Typography>
              </div>

              <div className="flex flex-wrap gap-8">
                <RatingStat
                  label="Mediarate"
                  rating={formatRating(data.averageRating)}
                  caption={
                    data.ratingCount > 0
                      ? `${data.ratingCount} ${data.ratingCount === 1 ? "rating" : "ratings"}`
                      : "No ratings yet"
                  }
                />
                <RatingStat
                  label={data.platform}
                  rating={formatRating(data.externalRating)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 empty:hidden">
                <MediaStatusSelect mediaId={data.id} />
                <AddToListButton mediaId={data.id} />
              </div>

              {data.description && (
                <Typography variant={"p"} className="max-w-prose">
                  {data.description}
                </Typography>
              )}
            </div>
          </div>

          <MediaReviews mediaId={data.id} />
        </div>
      )}
    </div>
  );
}

function MediaPageSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
      <Skeleton className="aspect-2/3 w-40 shrink-0 sm:w-64" />
      <div className="flex w-full flex-col gap-3">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-20 w-full max-w-prose" />
      </div>
    </div>
  );
}
