import { defineField, defineType } from 'sanity'

// Singleton: there is exactly one document of this type (see sanity/structure.ts and sanity.config.ts).
export const referentiesPagina = defineType({
  name: 'referentiesPagina',
  title: 'Referentiespagina',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', initialValue: 'Trouwe relaties van Barning Rental' }),
    defineField({ name: 'intro', title: 'Introductie', type: 'text', rows: 4, validation: r => r.required() }),
    defineField({
      name: 'seoDescription',
      title: 'Zoekmachine beschrijving',
      type: 'text',
      rows: 2,
      description: 'Maximaal 160 tekens. Wordt getoond in Google onder de paginatitel.',
      validation: r => r.max(160),
    }),
    defineField({ name: 'ctaTitle', title: 'Call-to-action titel', type: 'string' }),
    defineField({ name: 'ctaText', title: 'Call-to-action tekst', type: 'text', rows: 2 }),
    defineField({ name: 'ctaLabel', title: 'Knoptekst', type: 'string' }),
    defineField({
      name: 'ctaHref',
      title: 'Knoplink',
      type: 'string',
      description: 'Pagina op deze website, bijv. /contact',
      initialValue: '/contact',
    }),
  ],
  preview: { prepare: () => ({ title: 'Referentiespagina' }) },
})
