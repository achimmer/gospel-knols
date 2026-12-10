import {defineArrayMember, defineField, defineType, type FieldDefinition} from 'sanity'

/**
 * The blocks a page is built from. Each one is a section of a page.
 * Field names match the website's block components in nextjs-app/app/components/Block.tsx.
 */

const TARGET_HELP =
  'Where it goes: "page:speaking" for a page on this site (use the page\'s slug), "#form" for the form on the same page, or a full https address.'

const isTarget = (t?: string) =>
  !t || t === '#form' || /^page:[a-z0-9-]+$/.test(t) || /^https:\/\//.test(t) ? true : TARGET_HELP

const str = (name: string, title: string, max: number, required = false, description?: string) =>
  defineField({
    name,
    title,
    type: 'string',
    description,
    validation: (rule) => (required ? rule.required().max(max) : rule.max(max)),
  })

const long = (name: string, title: string, max: number, required = false) =>
  defineField({
    name,
    title,
    type: 'text',
    rows: 3,
    validation: (rule) => (required ? rule.required().max(max) : rule.max(max)),
  })

const target = (name: string, title: string, required = false) =>
  defineField({
    name,
    title,
    type: 'string',
    description: TARGET_HELP,
    validation: (rule) => (required ? rule.required() : rule).custom(isTarget),
  })

const picture = (name: string, title: string, altName: string) => [
  defineField({name, title, type: 'image', options: {hotspot: true}}),
  defineField({
    name: altName,
    title: `${title}: description`,
    type: 'string',
    description: 'A short description of the picture, for people who cannot see it.',
    validation: (rule) =>
      rule.max(140).custom((alt, context) =>
        (context.parent as Record<string, {asset?: unknown}>)?.[name]?.asset && !alt
          ? 'A picture needs a description'
          : true,
      ),
  }),
]

const paragraphs = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({type: 'text', rows: 4})],
    validation: (rule) => rule.required().min(1),
  })

/** Notes about what is still needed. Shown on the site only while it is a draft. */
const missing = defineField({
  name: 'missing',
  title: 'Still needed',
  type: 'array',
  of: [defineArrayMember({type: 'string'})],
  description: 'Notes about what is still needed here. Visitors only see these while the site is a draft.',
})

const list = (
  name: string,
  title: string,
  fields: FieldDefinition[],
  min: number,
  max: number,
  previewTitle = 'title',
) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        fields,
        preview: {select: {title: previewTitle}},
      }),
    ],
    validation: (rule) => rule.required().min(min).max(max),
  })

const block = (name: string, title: string, previewField: string, fields: FieldDefinition[]) =>
  defineType({
    name,
    title,
    type: 'object',
    fields: [...fields, missing],
    preview: {
      select: {heading: previewField},
      prepare: ({heading}) => ({title: heading || title, subtitle: title}),
    },
  })

export const heroAction = block('heroAction', 'Opening', 'headline', [
  str('eyebrow', 'Small line above the headline', 70),
  str('headline', 'Headline', 90, true),
  long('subhead', 'Sentence under the headline', 200, true),
  str('action_label', 'Button label', 24),
  target('action_target', 'Button goes to'),
  str('reassurance_line', 'Small line under the button', 90),
  ...picture('image', 'Picture', 'image_alt'),
  defineField({
    name: 'align',
    title: 'Layout',
    type: 'string',
    options: {list: ['left', 'center'], layout: 'radio'},
  }),
  defineField({
    name: 'backdrop',
    title: 'Background',
    type: 'string',
    options: {
      list: [
        {title: 'Plain', value: 'none'},
        {title: 'Colored band', value: 'layers'},
      ],
      layout: 'radio',
    },
  }),
  defineField({
    name: 'paths',
    title: 'Starting points under the headline',
    type: 'array',
    of: [
      defineArrayMember({
        type: 'object',
        fields: [
          str('title', 'Title', 40, true),
          str('body', 'Text', 100, true),
          str('link_label', 'Link label', 40, true),
          target('link_target', 'Link goes to', true),
        ],
        preview: {select: {title: 'title'}},
      }),
    ],
    validation: (rule) => rule.max(3),
  }),
])

export const linkCards = block('linkCards', 'Cards with links', 'heading', [
  str('heading', 'Heading', 60),
  long('intro', 'Introduction', 200),
  defineField({
    name: 'columns',
    title: 'Cards per row',
    type: 'number',
    options: {list: [2, 3], layout: 'radio'},
    initialValue: 3,
  }),
  list(
    'items',
    'Cards',
    [
      str('label', 'Small label', 30),
      str('title', 'Title', 40, true),
      long('body', 'Text', 160, true),
      str('link_label', 'Link label', 40, true),
      target('link_target', 'Link goes to', true),
      ...picture('cover_image', 'Cover', 'cover_alt'),
    ],
    2,
    8,
  ),
])

export const titleList = block('titleList', 'List of books', 'heading', [
  str('heading', 'Heading', 60, true),
  long('intro', 'Introduction', 200),
  list(
    'items',
    'Books',
    [
      str('title', 'Title', 60, true),
      str('group', 'Topic', 30),
      str('status', 'Status', 60, false, 'For example "Coming January 2027" or "Available now".'),
      ...picture('cover_image', 'Cover', 'cover_alt'),
    ],
    2,
    10,
  ),
  str('action_label', 'Link label under the list', 30),
  target('action_target', 'Link goes to'),
])

export const prose = block('prose', 'Text', 'heading', [
  str('heading', 'Heading', 60, true),
  paragraphs('body', 'Paragraphs'),
])

export const points = block('points', 'Points', 'heading', [
  str('heading', 'Heading', 60),
  long('intro', 'Introduction', 200),
  defineField({name: 'across', title: 'Side by side on wide screens', type: 'boolean'}),
  list(
    'items',
    'Points',
    [str('label', 'Small label', 30), str('title', 'Title', 50, true), long('body', 'Text', 220)],
    2,
    8,
  ),
])

export const numberedSteps = block('numberedSteps', 'Numbered steps', 'heading', [
  str('heading', 'Heading', 50, true),
  long('intro', 'Introduction', 200),
  list(
    'steps',
    'Steps',
    [str('title', 'Title', 40, true), long('body', 'Text', 160, true), str('duration', 'How long', 20)],
    2,
    5,
  ),
  long('after', 'Line after the steps', 200),
])

export const keyFacts = block('keyFacts', 'Facts', 'heading', [
  str('heading', 'Heading', 50),
  list('rows', 'Rows', [str('label', 'Label', 24, true), str('value', 'Value', 80, true)], 2, 5, 'label'),
])

export const feeRows = block('feeRows', 'Fees', 'heading', [
  str('heading', 'Heading', 50, true),
  list(
    'rows',
    'Rows',
    [str('label', 'Service', 40, true), str('amount', 'Fee', 30, true), str('note', 'Note', 100)],
    1,
    6,
    'label',
  ),
  str('minimum_line', 'Minimum line', 120),
  long('footnote', 'Footnote', 240),
])

export const inquiryForm = block('inquiryForm', 'Inquiry form', 'heading', [
  str('heading', 'Heading', 50, true),
  long('intro', 'Introduction', 200),
  list(
    'fields',
    'Questions',
    [
      defineField({
        name: 'name',
        title: 'Field name',
        type: 'string',
        description: 'Lowercase letters and underscores, for example "organization".',
        validation: (rule) => rule.required().regex(/^[a-z_]+$/),
      }),
      str('label', 'Question', 50, true),
      defineField({
        name: 'kind',
        title: 'Kind of answer',
        type: 'string',
        options: {
          list: [
            {title: 'Short text', value: 'text'},
            {title: 'Email address', value: 'email'},
            {title: 'Long text', value: 'long'},
          ],
        },
        initialValue: 'text',
      }),
      str('hint', 'Hint', 80),
      defineField({name: 'optional', title: 'Optional', type: 'boolean'}),
    ],
    2,
    7,
    'label',
  ),
  str('submit_label', 'Button label', 24, true),
  long('note', 'Note under the button', 200),
  str('thanks_page', 'Thank-you page slug', 60, true),
])

export const optInForm = block('optInForm', 'Weekly letter signup', 'heading', [
  str('heading', 'Heading', 50),
  str('submit_label', 'Button label', 24, true),
  str('thanks_page', 'Thank-you page slug', 60, true),
])

export const confirmationPanel = block('confirmationPanel', 'Thank-you message', 'heading', [
  str('heading', 'Heading', 50, true),
  long('body', 'Text', 160, true),
])

export const actionBand = block('actionBand', 'Band with a button', 'line', [
  str('line', 'Line', 70),
  str('action_label', 'Button label', 24, true),
  target('action_target', 'Button goes to', true),
])

export const blockTypes = [
  heroAction,
  linkCards,
  titleList,
  prose,
  points,
  numberedSteps,
  keyFacts,
  feeRows,
  inquiryForm,
  optInForm,
  confirmationPanel,
  actionBand,
]
