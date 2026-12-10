import {
  getMediaById,
  getReleaseYear,
  isNotFoundError,
  MEDIA_TYPE_LABELS,
  MediaApi,
} from "@/src/entities/media";
import { ReviewApi } from "@/src/entities/review";
import { ROUTES } from "@/src/shared/const/routes";
import {
  BASE_OPEN_GRAPH,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  toMetaDescription,
} from "@/src/shared/const/site";
import { MediaPage } from "@/src/views/media-page";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

// * generateMetadata and the page share one request to the backend
const loadMedia = cache(getMediaById);

const EXTRAS_SSR_TIMEOUT_MS = 1500;

// * the title and the poster for search engines and link previews
export async function generateMetadata({
  params,
}: PageProps<"/media/[id]">): Promise<Metadata> {
  const { id } = await params;
  // * a 404 or an error is shown by the page, the tags just stay default
  const media = await loadMedia(id).catch(() => null);
  if (!media) return {};

  const year = getReleaseYear(media.releaseDate);
  const title = year ? `${media.title} (${year})` : media.title;
  const description = media.description
    ? toMetaDescription(media.description)
    : `${MEDIA_TYPE_LABELS[media.type].singular} ratings and reviews on ${SITE_NAME}.`;
  const url = ROUTES.media(media.id);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type: media.type === "MOVIE" ? "video.movie" : "video.tv_show",
      title,
      description,
      url,
      images: media.imageUrl
        ? [{ url: media.imageUrl, alt: media.title }]
        : [DEFAULT_OG_IMAGE],
    },
    // * a portrait poster fits a small preview better than a wide one
    twitter: { card: media.imageUrl ? "summary" : "summary_large_image" },
  };
}

// * the media and the first page of reviews come in the html, so search engines
// * see the text and the page shows up without loading skeletons.
// * the client components pick the data up from the query cache
export default async function MediaRoutePage({
  params,
}: PageProps<"/media/[id]">) {
  const { id } = await params;
  const queryClient = new QueryClient();

  // * a failed request is left out of the cache, the browser then loads the reviews itself
  const reviewsPrefetch = queryClient
    .infiniteQuery(ReviewApi.listInfiniteQueryOptions(id))
    .catch(() => {});

  // * genres and cast come in the html too, but a slow external source must not
  // * hold the page back: after the timeout the browser loads them itself
  const extrasPrefetch = Promise.race([
    queryClient.query(MediaApi.extrasQueryOptions(id)).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, EXTRAS_SSR_TIMEOUT_MS)),
  ]);

  try {
    queryClient.setQueryData(
      MediaApi.byIdQueryOptions(id).queryKey,
      await loadMedia(id),
    );
  } catch (e) {
    // * a real 404 status instead of a 200 page that says "not found"
    if (isNotFoundError(e)) notFound();
    // * any other error: the browser retries and shows it if it fails again
  }

  await Promise.all([reviewsPrefetch, extrasPrefetch]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MediaPage id={id} />
    </HydrationBoundary>
  );
}
