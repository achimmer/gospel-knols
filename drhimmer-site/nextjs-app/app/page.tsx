import type { Metadata } from "next";
import { notFound } from "next/navigation";

import SiteShell from "@/app/components/SiteShell";
import { getPage } from "@/sanity/lib/content";

/** The front page is the page with the slug "home". */
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home", false);
  return {
    title: page?.title,
    description: page?.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const page = await getPage("home");
  if (!page) return notFound();
  return <SiteShell page={page} />;
}
