export const SITE_NAME = "Mediarate";

export const SITE_DESCRIPTION =
  "Discover movies, TV shows, manga, light novels and books, rate them from 1 to 10 and see what other people think.";

// * meta tags and the sitemap need absolute links. read on the server at request time,
// * so the same docker image works on any domain
export function getSiteUrl() {
  return process.env.SITE_URL ?? "http://localhost:5000";
}

// * a page that sets its own openGraph replaces the whole object from the layout,
// * so every page spreads this in
export const BASE_OPEN_GRAPH = {
  siteName: SITE_NAME,
  locale: "en_US",
  type: "website",
} as const;

// * app/opengraph-image.tsx. pages without a picture of their own (no poster,
// * no avatar) point to it, because their openGraph replaces the inherited one
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: rate what you enjoy`,
};

// * a meta description is cut by search engines at ~160 characters anyway
export function toMetaDescription(text: string, maxLength = 160) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxLength) return flat;

  return `${flat.slice(0, maxLength - 1).replace(/\s+\S*$/, "")}…`;
}
