import { getSiteUrl } from "@/src/shared/const/site";
import type { MetadataRoute } from "next";

// * the domain is read when a crawler asks, not baked in at build time
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
