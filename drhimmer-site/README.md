# DrHimmer.com

The website for Dr. Richard P. Himmer: a Next.js site (`nextjs-app`) and a Sanity Studio (`studio`) where its
content is edited. It is built on the same Next.js and Sanity base as Abram's other site for the author,
so the two sites are maintained the same way.

## Running it

Use Node 22 (`nvm install`, then `nvm use`) and npm 10.9.8. See [DEPENDENCY-MAINTENANCE.md](DEPENDENCY-MAINTENANCE.md).

```shell
npm ci
npm run dev
```

The website runs at http://localhost:3000 and the Studio at http://localhost:3333.
`npm run dev:next` runs the website alone.

## Before Sanity is connected

With no `NEXT_PUBLIC_SANITY_PROJECT_ID` set, the website shows the content in
`nextjs-app/content/seed.json` and the pictures in `nextjs-app/public/seed`. Nothing else is needed to
build, review or deploy it. The Studio does not work in this state.

## Connecting Sanity

1. Create a Sanity project and a `production` dataset.
2. Copy `nextjs-app/.env.example` to `nextjs-app/.env.local` and `studio/.env.example` to `studio/.env`,
   and fill in the project ID. The website also needs a read token (`SANITY_API_READ_TOKEN`).
3. Load the starting content, once, into the empty dataset:

   ```shell
   node scripts/seed-to-import.mjs
   cd studio && npx sanity dataset import ../import.ndjson production
   ```

4. From then on the content lives in Sanity. `seed.json` is no longer read.

## How a page is put together

A page is a list of blocks, drawn in order. The page with the slug `home` is the front page.

- Block fields and their limits: `studio/src/schemaTypes/objects/blocks.ts`
- How each block is drawn: `nextjs-app/app/components/Block.tsx`
- The name, menu, footer and draft bar: `nextjs-app/app/components/SiteShell.tsx`
- Styles: `nextjs-app/app/globals.css`

After changing the schema, run `npm run extract-types --workspace=studio` and
`npm run typegen --workspace=nextjs-app`, and commit both generated files.

## Draft and approved

Site Settings has a Status. While it is "Draft", every page shows a yellow bar listing open items, blocks
show their "still needed" notes, forms say they do not send anything, and search engines are told to stay
away. Set it to "Approved" to remove all of that.

## Not done yet

- Forms check what is typed and go to the thank-you page. They do not send anything. Delivery (Resend)
  plugs in at one place: the submit handler in `nextjs-app/app/components/FormBehavior.tsx`.
- No Sanity project, Studio deployment or Vercel project exists for this site yet.

## Where the content came from

The pages were first written as YAML for an Astro mock. `scripts/yaml-to-seed.mjs` is the one-off script
that turned them into `seed.json`. It is kept as a record and is not part of the build.
