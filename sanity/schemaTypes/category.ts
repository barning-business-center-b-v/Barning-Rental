import { defineField, defineType } from 'sanity'

export const category = defineType({
  name: 'category',
  title: 'Categorie',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Unieke naam', type: 'slug', options: { source: 'title' }, validation: r => r.required() }),
    defineField({ name: 'intro', title: 'Beschrijving', type: 'text', rows: 3 }),       // customer language, not internal jargon
    defineField({ name: 'order', title: 'Volgorde', type: 'number' }),
    defineField({ name: 'seo', title: 'Zoekmachine beschrijving', type: 'seo' }),
  ],
})