import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons/Document'

import {blockTypes} from '../objects/blocks'

/**
 * One page of the site. A page is a list of blocks, drawn in order.
 * The page with the slug "home" is the front page.
 */

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'For finding the page in this list. Visitors do not see it.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'The page\'s address. "speaking" is served at /speaking. "home" is the front page.',
      validation: (rule) => rule.required(),
      options: {source: 'name', maxLength: 96},
    }),
    defineField({
      name: 'pageType',
      title: 'Kind of page',
      type: 'string',
      options: {
        list: [
          {title: 'Front page', value: 'home'},
          {title: 'Inner page', value: 'info'},
          {title: 'Thank-you page', value: 'thank-you'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Browser title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description for search engines',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'blocks',
      title: 'Blocks',
      type: 'array',
      of: blockTypes.map((b) => defineArrayMember({type: b.name})),
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'claims',
      title: 'Claims and their sources',
      type: 'array',
      description: 'Every factual claim on the page, with where it comes from. Not shown to visitors.',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'text', title: 'Claim', type: 'text', rows: 2}),
            defineField({name: 'source', title: 'Source', type: 'text', rows: 2}),
          ],
          preview: {select: {title: 'text', subtitle: 'source'}},
        }),
      ],
    }),
    defineField({
      name: 'openItems',
      title: 'Open items',
      type: 'array',
      description: 'Things still to settle on this page. Listed in the yellow draft bar while the site is a draft.',
      of: [defineArrayMember({type: 'text', rows: 2})],
    }),
  ],
  preview: {select: {title: 'name', subtitle: 'slug.current'}},
})
