import type { MetadataRoute } from "next";

import { getSitemapPages } from "@/sanity/lib/content";
import { getSiteUrl } from "@/sanity/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteUrl();
  const pages = await getSitemapPages();
  return pages.map(({ slug, updatedAt }) => ({
    url: slug === "home" ? origin.href : new URL(`/${slug}`, origin).href,
    lastModified: updatedAt,
    priority: slug === "home" ? 1 : 0.8,
    changeFrequency: "monthly" as const,
  }));
}
