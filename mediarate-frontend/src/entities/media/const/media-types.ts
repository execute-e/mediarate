import { ROUTES } from "@/src/shared/const/routes";
import { MediaType } from "../model/types";

export const MEDIA_TYPE_SLUGS = {
  movie: "MOVIE",
  tv: "TV",
  manga: "MANGA",
  "light-novel": "LIGHT_NOVEL",
  book: "BOOK",
} as const satisfies Record<string, MediaType>;

export type MediaTypeSlug = keyof typeof MEDIA_TYPE_SLUGS;

// * every media type in display order. lists (shelves, nav, tabs) map over this,
// * so a new type shows up everywhere once it is added to MEDIA_TYPE_SLUGS
export const MEDIA_TYPES: MediaType[] = Object.values(MEDIA_TYPE_SLUGS);

// * Record<MediaType, ...> makes TS demand an entry for every new media type
export const MEDIA_TYPE_TO_SLUG: Record<MediaType, MediaTypeSlug> = {
  MOVIE: "movie",
  TV: "tv",
  MANGA: "manga",
  LIGHT_NOVEL: "light-novel",
  BOOK: "book",
};

// * the lower-case forms are for the middle of a sentence: "TV".toLowerCase()
// * would give "tv"
export const MEDIA_TYPE_LABELS: Record<
  MediaType,
  {
    singular: string;
    plural: string;
    singularLower: string;
    pluralLower: string;
  }
> = {
  MOVIE: {
    singular: "Movie",
    plural: "Movies",
    singularLower: "movie",
    pluralLower: "movies",
  },
  TV: {
    singular: "TV show",
    plural: "TV shows",
    singularLower: "TV show",
    pluralLower: "TV shows",
  },
  MANGA: {
    singular: "Manga",
    plural: "Manga",
    singularLower: "manga",
    pluralLower: "manga",
  },
  LIGHT_NOVEL: {
    singular: "Light novel",
    plural: "Light novels",
    singularLower: "light novel",
    pluralLower: "light novels",
  },
  BOOK: {
    singular: "Book",
    plural: "Books",
    singularLower: "book",
    pluralLower: "books",
  },
};

// * where the catalog of each type comes from
export const MEDIA_TYPE_SOURCES: Record<MediaType, string> = {
  MOVIE: "TMDB",
  TV: "TMDB",
  MANGA: "AniList",
  LIGHT_NOVEL: "AniList",
  BOOK: "Open Library",
};

export const DEFAULT_MEDIA_TYPE_SLUG: MediaTypeSlug = "movie";

export function isMediaTypeSlug(value: string): value is MediaTypeSlug {
  return Object.hasOwn(MEDIA_TYPE_SLUGS, value);
}

export const MEDIA_NAV = MEDIA_TYPES.map((type) => ({
  type,
  label: MEDIA_TYPE_LABELS[type].plural,
  href: ROUTES.discoverByType(MEDIA_TYPE_TO_SLUG[type]),
}));
