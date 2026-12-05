import {
  getMediaById,
  getReleaseYear,
  MEDIA_TYPE_LABELS,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import {
  BASE_OPEN_GRAPH,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  toMetaDescription,
} from "@/src/shared/const/site";
import { MediaPage } from "@/src/views/media-page";
import { Metadata } from "next";

// * the title and the poster for search engines and link previews.
// * the page itself loads the media in the browser
export async function generateMetadata({
  params,
}: PageProps<"/media/[id]">): Promise<Metadata> {
  const { id } = await params;
  // * a 404 or an error is shown by the page, the tags just stay default
  const media = await getMediaById(id).catch(() => null);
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

export default async function MediaRoutePage({
  params,
}: PageProps<"/media/[id]">) {
  const { id } = await params;
  return <MediaPage id={id} />;
}
