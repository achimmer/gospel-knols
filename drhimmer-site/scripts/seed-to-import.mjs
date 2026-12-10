// Turns nextjs-app/content/seed.json into a file `sanity dataset import` can load, pictures included.
// Run once, when the Sanity project is new and empty. See README.md, "Connecting Sanity".
//
//   node scripts/seed-to-import.mjs
//   cd studio && npx sanity dataset import ../import.ndjson production
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const seed = JSON.parse(fs.readFileSync(path.join(root, 'nextjs-app/content/seed.json'), 'utf8'))

/** A picture in the seed names a file in nextjs-app/public/seed. The import uploads that file. */
function withAssets(value) {
  if (Array.isArray(value)) return value.map(withAssets)
  if (value && typeof value === 'object') {
    if (value._type === 'image' && value.seedFile) {
      const file = path.join(root, 'nextjs-app/public/seed', value.seedFile)
      return {_type: 'image', _sanityAsset: `image@${pathToFileURL(file).href}`}
    }
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withAssets(v)]))
  }
  return value
}

const documents = [seed.settings, ...seed.pages].map(withAssets)
fs.writeFileSync(path.join(root, 'import.ndjson'), documents.map((d) => JSON.stringify(d)).join('\n') + '\n')
console.log(`${documents.length} documents written to import.ndjson`)
