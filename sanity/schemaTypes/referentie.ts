import { defineArrayMember, defineField, defineType } from 'sanity'

export const referentie = defineType({
  name: 'referentie',
  title: 'Referentie',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Naam', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Unieke naam', type: 'slug', options: { source: 'name' }, validation: r => r.required() }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      description: 'Bij voorkeur een PNG of SVG met transparante achtergrond.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternatieve tekst',
          type: 'string',
          description: 'Beschrijf het logo voor schermlezers, bijv. "Logo van Bloemencorso Bollenstreek".',
          validation: r => r.required(),
        }),
      ],
      validation: r => r.required(),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Korte beschrijving',
      type: 'text',
      rows: 3,
      description: 'Twee à drie zinnen. Wordt getoond op de kaart in het overzicht.',
      validation: r => r.required(),
    }),
    defineField({
      name: 'longDescription',
      title: 'Uitgebreide beschrijving',
      type: 'text',
      rows: 10,
      description: 'Alleen nodig als deze relatie "uitgelicht" is. Laat een lege regel tussen alinea’s.',
    }),
    defineField({
      name: 'url',
      title: 'Website',
      type: 'url',
      description: 'Link naar de website van de relatie, inclusief https://',
      validation: r => r.required(),
    }),
    defineField({
      name: 'extraLinks',
      title: 'Extra links',
      type: 'array',
      description: 'Optioneel. Alleen zichtbaar bij uitgelichte relaties.',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'label', title: 'Linktekst', type: 'string', validation: r => r.required() }), // "Visit Duin- & Bollenstreek"
          defineField({ name: 'href', title: 'URL', type: 'url', validation: r => r.required() }),
        ],
      })],
    }),
    defineField({
      name: 'stats',
      title: 'Kerncijfers',
      type: 'array',
      description: 'Optioneel. Alleen zichtbaar bij uitgelichte relaties, bijv. "250+" / "portofoons".',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'value', title: 'Waarde', type: 'string', validation: r => r.required() }), // "250+"
          defineField({ name: 'label', title: 'Omschrijving', type: 'string', validation: r => r.required() }), // "portofoons"
        ],
        preview: { select: { title: 'value', subtitle: 'label' } },
      })],
    }),
    defineField({
      name: 'featured',
      title: 'Uitgelicht',
      type: 'boolean',
      description: 'Uitgelichte relaties worden groot bovenaan de pagina getoond.',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Volgorde',
      type: 'number',
      description: 'Lagere getallen staan hoger op de pagina (1 = eerste).',
    }),
  ],
  // Default sort in the Studio list. Editors can still switch sorting via the list menu.
  orderings: [
    { title: 'Volgorde', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
  preview: { select: { title: 'name', media: 'logo' } },
})
