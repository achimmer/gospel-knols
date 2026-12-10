/** One origin for metadata and sitemaps, independent of request Host headers. */
export function getSiteUrl(): URL {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://drhimmer.com");
  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("The website URL must use https:// or http://.");
  }
  return new URL(url.origin);
}
