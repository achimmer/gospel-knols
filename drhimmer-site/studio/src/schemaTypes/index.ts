import {page} from './documents/page'
import {blockTypes} from './objects/blocks'
import {settings} from './singletons/settings'

// Every content type in the Studio. https://www.sanity.io/docs/schema-types

export const schemaTypes = [
  // Singletons
  settings,
  // Documents
  page,
  // Objects
  ...blockTypes,
]
