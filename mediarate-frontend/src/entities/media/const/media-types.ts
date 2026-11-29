import { MediaType } from "../model/types";

export const MEDIA_TYPE_SLUGS = {
  movie: "MOVIE",
  tv: "TV",
} as const satisfies Record<string, MediaType>;

export type MediaTypeSlug = keyof typeof MEDIA_TYPE_SLUGS;

// * Record<MediaType, ...> makes TS demand an entry for every new media type
export const MEDIA_TYPE_TO_SLUG: Record<MediaType, MediaTypeSlug> = {
  MOVIE: "movie",
  TV: "tv",
};

export const MEDIA_TYPE_LABELS: Record<
  MediaType,
  { singular: string; plural: string }
> = {
  MOVIE: { singular: "Movie", plural: "Movies" },
  TV: { singular: "TV show", plural: "TV shows" },
};

export const DEFAULT_MEDIA_TYPE_SLUG: MediaTypeSlug = "movie";

export function isMediaTypeSlug(value: string): value is MediaTypeSlug {
  return Object.hasOwn(MEDIA_TYPE_SLUGS, value);
}
