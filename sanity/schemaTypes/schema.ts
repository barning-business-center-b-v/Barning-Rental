import { defineField, defineType } from 'sanity'

export const seo = defineType({
  name: 'seo',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', validation: r => r.max(60) }),
    defineField({ name: 'description', title: 'Beschrijving', type: 'text', rows: 2, validation: r => r.max(160) }),
    defineField({ name: 'noIndex', type: 'boolean', initialValue: false }),
  ],
})