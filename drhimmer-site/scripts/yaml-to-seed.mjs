// One-off migration: turns the page files written for the Astro mock (YAML) into the documents this
// site uses. It wrote nextjs-app/content/seed.json. After the content is in Sanity, edit it there.
//
//   node scripts/yaml-to-seed.mjs <folder with client.yaml, pages/ and assets/> <folder whose node_modules has yaml>
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import {createRequire} from 'node:module'

const [src, modulesFrom] = process.argv.slice(2)
if (!src || !modulesFrom) throw new Error('usage: yaml-to-seed.mjs <lander folder> <folder with yaml>')
const yaml = createRequire(path.resolve(modulesFrom, 'package.json'))('yaml')
const read = (f) => yaml.parse(fs.readFileSync(path.join(src, f), 'utf8'))
const root = path.resolve(import.meta.dirname, '..')
const publicDir = path.join(root, 'nextjs-app/public/seed')

const camel = (s) => s[0].toLowerCase() + s.slice(1)
const key = (...parts) => crypto.createHash('sha1').update(parts.join('/')).digest('hex').slice(0, 12)
const IMAGE_FIELDS = new Set(['image', 'cover_image'])

/** Adds _key to every object in an array, and turns picture file names into image fields. */
function shape(value, trail) {
  if (Array.isArray(value)) {
    return value.map((v, i) =>
      v && typeof v === 'object' ? {_key: key(trail, i), ...shape(v, `${trail}/${i}`)} : v,
    )
  }
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      if (IMAGE_FIELDS.has(k)) {
        fs.copyFileSync(path.join(src, 'assets', v), path.join(publicDir, v))
        // "_sanityAsset" is what `sanity dataset import` reads; "seedFile" is what the site shows before then.
        out[k] = {_type: 'image', seedFile: v}
      } else out[k] = shape(v, `${trail}/${k}`)
    }
    return out
  }
  return value
}

const client = read('client.yaml')
const settings = {
  _id: 'siteSettings',
  _type: 'settings',
  status: client.status,
  name: client.firm.name,
  legalName: client.firm.legalName,
  ...(client.firm.headerAction ? {headerAction: client.firm.headerAction} : {}),
  menu: shape(client.firm.menu ?? [], 'menu'),
  footerLinks: shape(client.firm.footerLinks ?? [], 'footerLinks'),
  footerText: client.disclosures.footer,
  emailConsent: client.disclosures.emailConsent,
  openItems: client.openItems ?? [],
}

const pages = fs
  .readdirSync(path.join(src, 'pages'))
  .filter((f) => f.endsWith('.yaml'))
  .sort()
  .map((f) => {
    const slug = f.replace(/\.yaml$/, '')
    const p = read(`pages/${f}`)
    return {
      _id: `page-${slug}`,
      _type: 'page',
      name: slug === 'home' ? 'Home' : slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()),
      slug: {_type: 'slug', current: slug},
      pageType: p.type,
      title: p.title,
      description: p.description,
      blocks: p.blocks.map(({block, form, ...rest}, i) => ({
        _key: key(slug, i),
        _type: camel(block),
        // The weekly letter signup kept its fields under "form" in the old files.
        ...shape({...(form ?? {}), ...rest}, `${slug}/${i}`),
      })),
      claims: shape(p.claims ?? [], `${slug}/claims`),
      openItems: p.openItems ?? [],
    }
  })

fs.writeFileSync(path.join(root, 'nextjs-app/content/seed.json'), JSON.stringify({settings, pages}, null, 2) + '\n')
console.log(`${pages.length} pages written`)
