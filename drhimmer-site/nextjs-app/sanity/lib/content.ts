import "server-only";

import seed from "@/content/seed.json";
import { hasSanity } from "./api";
import { getPageQuery, pagesSlugs, settingsQuery, sitemapData } from "./queries";

/**
 * Where the pages get their content. With a Sanity project connected, it comes from Sanity.
 * Before that, it comes from content/seed.json, so the site can be built and reviewed.
 */

export type Block = { _key: string; _type: string; [field: string]: any };

export type PageContent = {
  _id: string;
  slug: string;
  pageType: "home" | "info" | "thank-you";
  title: string;
  description: string;
  openItems?: string[] | null;
  blocks: Block[];
};

type MenuItem = { _key: string; label: string; target: string };

export type Settings = {
  status: "draft" | "approved";
  name: string;
  legalName: string;
  headerAction?: { label?: string; target?: string } | null;
  menu?: MenuItem[] | null;
  footerLinks?: { _key: string; label: string; note?: string; href: string }[] | null;
  footerText?: string[] | null;
  emailConsent?: string | null;
  openItems?: string[] | null;
};

const seedPicture = (image?: { seedFile?: string }) =>
  image?.seedFile ? `/seed/${image.seedFile}` : null;

function seedPage(slug: string): PageContent | null {
  const page = seed.pages.find((p) => p.slug.current === slug);
  if (!page) return null;
  return {
    ...page,
    slug,
    pageType: page.pageType as PageContent["pageType"],
    blocks: (page.blocks as Block[]).map((b) => ({
      ...b,
      image_url: seedPicture(b.image),
      items: b.items?.map((x: any) => ({ ...x, cover_url: seedPicture(x.cover_image) })),
    })),
  };
}

export async function getSettings(stega = true): Promise<Settings> {
  if (!hasSanity) return seed.settings as Settings;
  const { sanityFetch } = await import("./live");
  const { data } = await sanityFetch({ query: settingsQuery, stega });
  if (!data) throw new Error("Site Settings has not been published in Sanity yet.");
  return data as unknown as Settings;
}

export async function getPage(slug: string, stega = true): Promise<PageContent | null> {
  if (!hasSanity) return seedPage(slug);
  const { sanityFetch } = await import("./live");
  const { data } = await sanityFetch({ query: getPageQuery, params: { slug }, stega });
  return data as unknown as PageContent | null;
}

/** Every published page's slug, including "home". */
export async function getPageSlugs(): Promise<string[]> {
  if (!hasSanity) return seed.pages.map((p) => p.slug.current);
  const { sanityFetch } = await import("./live");
  const { data } = await sanityFetch({ query: pagesSlugs, perspective: "published", stega: false });
  return data.flatMap((p) => (p.slug ? [p.slug] : []));
}

/** Pages a search engine should know about: everything but the thank-you pages. */
export async function getSitemapPages(): Promise<{ slug: string; updatedAt?: string }[]> {
  if (!hasSanity) {
    return seed.pages.filter((p) => p.pageType !== "thank-you").map((p) => ({ slug: p.slug.current }));
  }
  const { sanityFetch } = await import("./live");
  const { data } = await sanityFetch({ query: sitemapData, perspective: "published", stega: false });
  return data.flatMap((p) => (p.slug ? [{ slug: p.slug, updatedAt: p._updatedAt }] : []));
}
