import "./globals.css";

import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import { draftMode } from "next/headers";
import { stegaClean } from "next-sanity";
import { VisualEditing } from "next-sanity/visual-editing";
import { Toaster } from "sonner";

import DraftModeToast from "@/app/components/DraftModeToast";
import { hasSanity } from "@/sanity/lib/api";
import { getSettings } from "@/sanity/lib/content";
import { getSiteUrl } from "@/sanity/lib/site-url";
import { handleError } from "./client-utils";

export async function generateMetadata(): Promise<Metadata> {
  // Metadata should never contain stega
  const settings = await getSettings(false);
  return {
    metadataBase: getSiteUrl(),
    title: settings.name,
    // While the site is a draft, search engines are told to stay away.
    ...(settings.status !== "approved" ? { robots: { index: false, follow: false } } : {}),
  };
}

const newsreader = Newsreader({
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

export const revalidate = 10;

/**
 * Runs before the page paints.
 * 1. Moving between pages slides sideways: toward a page further along the menu, the new page comes in
 *    from the right; going back, from the left. Browsers without view transitions skip it.
 * 2. If the reader hid the draft notes on an earlier page, they stay hidden.
 */
const headScript = (order: string[]) => `
(() => {
  const order = ${JSON.stringify(order)};
  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition) return;
    const at = (u) => { try { return order.indexOf(new URL(u, location.href).pathname.replace(/\\//g, "")); } catch { return -1; } };
    const from = at(globalThis.navigation?.activation?.from?.url ?? document.referrer), to = at(location.href);
    if (from === to) { e.viewTransition.skipTransition(); return; }
    const cls = to === -1 || from === -1 || to > from ? "nav-forward" : "nav-back";
    document.documentElement.classList.add(cls);
    e.viewTransition.finished.finally(() => document.documentElement.classList.remove(cls));
  });
  try { if (localStorage.getItem("notesOff") === "1") document.documentElement.setAttribute("data-notes-off", ""); } catch {}
})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled: isDraftMode } = await draftMode();
  const settings = await getSettings(false);
  // The home page comes first, then the menu's pages in order.
  const order = ["", ...(settings.menu ?? []).map((m) => stegaClean(m.target)).filter((t) => t.startsWith("page:")).map((t) => t.slice(5))];
  const SanityLive = hasSanity ? (await import("@/sanity/lib/live")).SanityLive : null;

  return (
    // The script above adds a class and an attribute to <html> before React starts.
    <html lang="en" data-fonts="newsreader-figtree" className={`${newsreader.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript(order) }} />
      </head>
      <body>
        {/* The <Toaster> component is responsible for rendering toast notifications used in /app/client-utils.ts and /app/components/DraftModeToast.tsx */}
        <Toaster />
        {isDraftMode && (
          <>
            <DraftModeToast />
            {/*  Enable Visual Editing, only to be rendered when Draft Mode is enabled */}
            <VisualEditing />
          </>
        )}
        {/* The <SanityLive> component is responsible for making all sanityFetch calls in your application live, so should always be rendered. */}
        {SanityLive && <SanityLive onError={handleError} />}
        {children}
        {process.env.VERCEL === "1" && <SpeedInsights />}
      </body>
    </html>
  );
}
