import {
  getMediaList,
  MEDIA_TYPE_SLUGS,
  MEDIA_TYPE_TO_SLUG,
  type MediaType,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import { getSiteUrl } from "@/src/shared/const/site";
import type { MetadataRoute } from "next";

// * built when a crawler asks: the backend isn't there at build time
// TODO: cache the media list in redis, now every request hits the backend
// TODO: (up to MAX_PAGES requests per media type)
export const dynamic = "force-dynamic";

const PAGE_SIZE = 100; // * the backend's max limit
const MAX_PAGES = 20; // * 2000 per type, far below the 50 000 a sitemap allows

async function getAllMediaIds(type: MediaType) {
  const ids: string[] = [];
  let total = 0;

  for (let page = 1; page <= MAX_PAGES; page++) {
    const list = await getMediaList({ type, page, limit: PAGE_SIZE });
    ids.push(...list.items.map((media) => media.id));
    total = list.total;
    if (page >= list.totalPages) break;
  }

  // * the rest is left out of the sitemap. time to split it with generateSitemaps
  if (total > ids.length) {
    console.warn(
      `sitemap: ${total} ${type} in the db, only the first ${ids.length} are listed`,
    );
  }

  return ids;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const types = Object.values(MEDIA_TYPE_SLUGS);

  // * if the backend fails, the crawler gets a 500 and comes back later,
  // * instead of a sitemap without any media
  const mediaIds = (await Promise.all(types.map(getAllMediaIds))).flat();

  return [
    {
      url: `${siteUrl}${ROUTES.home()}`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}${ROUTES.lists()}`,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${siteUrl}${ROUTES.docsRules()}`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    ...types.map((type) => ({
      url: `${siteUrl}${ROUTES.discoverByType(MEDIA_TYPE_TO_SLUG[type])}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...mediaIds.map((id) => ({
      url: `${siteUrl}${ROUTES.media(id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
