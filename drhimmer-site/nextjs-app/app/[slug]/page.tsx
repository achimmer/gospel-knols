import type { Metadata } from "next";
import { notFound } from "next/navigation";

import SiteShell from "@/app/components/SiteShell";
import { getPage, getPageSlugs } from "@/sanity/lib/content";

type Props = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate the static params for the page.
 * Learn more: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
export async function generateStaticParams() {
  // The page with the slug "home" is served at "/" by app/page.tsx.
  return (await getPageSlugs()).filter((slug) => slug !== "home").map((slug) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await getPage(slug, false);
  return {
    title: page?.title,
    description: page?.description,
    alternates: { canonical: `/${slug}` },
    // A thank-you page is only reached from a form, never from a search.
    ...(page?.pageType === "thank-you" ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function Page(props: Props) {
  const { slug } = await props.params;
  const page = slug === "home" ? null : await getPage(slug);
  if (!page) return notFound();
  return <SiteShell page={page} />;
}
