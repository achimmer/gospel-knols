import {CogIcon} from '@sanity/icons/Cog'
import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Site settings: the name, the menu, the footer and the draft switch. One document for the whole site.
 */

export const settings = defineType({
  name: 'settings',
  title: 'Settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      description:
        'While this is "Draft", every page shows the yellow draft bar and the "still needed" notes, and search engines are told to stay away.',
      options: {
        list: [
          {title: 'Draft', value: 'draft'},
          {title: 'Approved', value: 'approved'},
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Name shown at the top',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'legalName',
      title: 'Name on the copyright line',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'headerAction',
      title: 'Button at the top right',
      type: 'object',
      description: 'Leave empty for no button.',
      fields: [
        defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.max(24)}),
        defineField({name: 'target', title: 'Goes to', type: 'string'}),
      ],
    }),
    defineField({
      name: 'menu',
      title: 'Menu',
      type: 'array',
      description: 'In order, left to right. Pages slide in this order.',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required().max(24)}),
            defineField({
              name: 'target',
              title: 'Goes to',
              type: 'string',
              description: '"page:speaking" for a page on this site, or a full https address.',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {select: {title: 'label', subtitle: 'target'}},
        }),
      ],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'footerLinks',
      title: 'Footer links',
      type: 'array',
      description: "The author's other sites.",
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required().max(40)}),
            defineField({name: 'note', title: 'Note', type: 'string', validation: (rule) => rule.max(60)}),
            defineField({name: 'href', title: 'Address', type: 'url', validation: (rule) => rule.required()}),
          ],
          preview: {select: {title: 'label', subtitle: 'note'}},
        }),
      ],
      validation: (rule) => rule.max(10),
    }),
    defineField({
      name: 'footerText',
      title: 'Footer text',
      type: 'array',
      of: [defineArrayMember({type: 'text', rows: 2})],
    }),
    defineField({
      name: 'emailConsent',
      title: 'Line under the weekly letter signup',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'openItems',
      title: 'Open items for the whole site',
      type: 'array',
      description: 'Listed in the yellow draft bar on every page while the site is a draft.',
      of: [defineArrayMember({type: 'text', rows: 2})],
    }),
  ],
  preview: {
    prepare() {
      return {title: 'Settings'}
    },
  },
})
