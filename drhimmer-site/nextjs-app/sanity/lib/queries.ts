import { defineQuery } from "next-sanity";

export const settingsQuery = defineQuery(`*[_type == "settings"][0]`);

export const getPageQuery = defineQuery(`
  *[_type == "page" && slug.current == $slug][0]{
    _id,
    _type,
    "slug": slug.current,
    pageType,
    title,
    description,
    openItems,
    blocks[]{
      ...,
      "image_url": image.asset->url + "?auto=format&fit=max&w=1400",
      items[]{
        ...,
        "cover_url": cover_image.asset->url + "?auto=format&fit=max&w=600"
      }
    }
  }
`);

export const pagesSlugs = defineQuery(`
  *[_type == "page" && defined(slug.current)]
  {"slug": slug.current}
`);

export const sitemapData = defineQuery(`
  *[_type == "page" && defined(slug.current) && pageType != "thank-you"] {
    "slug": slug.current,
    _updatedAt,
  }
`);
