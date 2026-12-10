import { defineEnableDraftMode } from "next-sanity/draft-mode";

import { hasSanity } from "@/sanity/lib/api";

/**
 * defineEnableDraftMode() is used to enable draft mode. Set the route of this file
 * as the previewMode.enable option for presentationTool in your sanity.config.ts
 * Learn more: https://github.com/sanity-io/next-sanity?tab=readme-ov-file#5-integrating-with-sanity-presentation-tool--visual-editing
 */

export async function GET(request: Request) {
  if (!hasSanity) return new Response("No Sanity project is connected.", { status: 404 });
  const [{ client }, { token }] = await Promise.all([
    import("@/sanity/lib/client"),
    import("@/sanity/lib/token"),
  ]);
  return defineEnableDraftMode({ client: client.withConfig({ token }) }).GET(request);
}
