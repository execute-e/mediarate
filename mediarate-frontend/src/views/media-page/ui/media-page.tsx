"use client";

import {
  isNotFoundError,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_TO_SLUG,
  MediaType,
  useMediaDetails,
  useMediaExtras,
} from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { MediaReviews } from "@/src/widgets/media-reviews";
import { MediaShelf } from "@/src/widgets/media-shelf";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaFacts } from "./media-facts";
import { MediaHero, REVIEW_SECTION_ID } from "./media-hero";
import { MediaPeople } from "./media-people";
import { MediaSection } from "./media-section";
import { MediaTrailer } from "./media-trailer";

// * what the people of each type are
const PEOPLE_TITLES: Record<MediaType, string> = {
  MOVIE: "Cast",
  TV: "Cast",
  MANGA: "Characters",
  LIGHT_NOVEL: "Characters",
  BOOK: "Characters",
};

interface MediaPageProps {
  id: string;
}

export function MediaPage({ id }: MediaPageProps) {
  const { data, isLoading, error } = useMediaDetails(id);
  // * a separate request: it may need the external source and take a while,
  // * the page must not wait for it. if it fails, the extra blocks are just absent
  const { extras, isLoading: isLoadingExtras } = useMediaExtras(id);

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
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Link
              href={ROUTES.discoverByType(MEDIA_TYPE_TO_SLUG[data.type])}
              className="group flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4 transition-transform duration-300 ease-(--ease-out-expo) group-hover:-translate-x-1" />
              {MEDIA_TYPE_LABELS[data.type].plural}
            </Link>
            <MediaHero media={data} extras={extras} />
          </div>

          {/* * on a phone the details sit between the description and the reviews,
              on a wide screen they are a column on the right */}
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:gap-x-12">
            <div className="flex min-w-0 flex-col gap-10 empty:hidden">
              {data.description && (
                <MediaSection title="Overview">
                  <Typography
                    variant={"p"}
                    className="max-w-prose whitespace-pre-line"
                  >
                    {data.description}
                  </Typography>
                </MediaSection>
              )}

              {isLoadingExtras && <Skeleton className="h-44 w-full" />}

              {extras?.trailerYoutubeId && (
                <MediaSection title="Trailer">
                  <MediaTrailer
                    youtubeId={extras.trailerYoutubeId}
                    title={data.title}
                    previewUrl={extras.backdropUrl}
                  />
                </MediaSection>
              )}

              {!!extras?.people.length && (
                <MediaSection title={PEOPLE_TITLES[data.type]}>
                  <MediaPeople people={extras.people} />
                </MediaSection>
              )}
            </div>

            <aside className="min-w-0 empty:hidden lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {isLoadingExtras && <Skeleton className="h-80 w-full" />}
              {extras && (
                <MediaFacts
                  releaseDate={data.releaseDate}
                  showFullDate={data.type !== "BOOK"}
                  extras={extras}
                />
              )}
            </aside>

            <div id={REVIEW_SECTION_ID} className="min-w-0 scroll-mt-24">
              <MediaReviews mediaId={data.id} />
            </div>
          </div>

          <MediaShelf type={data.type} />
        </div>
      )}
    </div>
  );
}

function MediaPageSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <Skeleton className="h-96 w-full rounded-3xl md:h-112" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-20 w-full max-w-prose" />
      </div>
    </div>
  );
}
