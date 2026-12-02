// sanity/schemaTypes/product.ts
import { defineArrayMember, defineField, defineType } from 'sanity'

export const product = defineType({
  name: 'product',
  title: 'Product', 
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Productnaam', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Unieke naam', type: 'slug', options: { source: 'name' }, validation: r => r.required() }),
    defineField({ name: 'category', title: 'Category', type: 'reference', to: [{ type: 'category' }], validation: r => r.required() }),
    defineField({ name: 'price', title: 'Dag prijs', type: 'number', description: 'Per dag, excl. BTW', validation: r => r.required().min(0) }),
    defineField({ name: 'succeeding_day_price', title: 'Opvolgende dagen prijs', type: 'number', description: 'dagprijs na de eerste dag'}),
    defineField({ name: 'weekend_price', title: 'Weekend prijs', type: 'number' }),
    defineField({ name: 'week_price', title: "Week prijs", type: 'number'}),
    defineField({ name: 'summary', title: 'beschrijving', type: 'text', rows: 2, validation: r => r.max(160) }),
    defineField({ name: 'body', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
    defineField({
      name: 'images',
      title: 'Fotos',
      type: 'array',
      of: [defineArrayMember({
        type: 'image',
        options: { hotspot: true },
        fields: [defineField({ name: 'alt', type: 'string', validation: r => r.required() })],
      })],
    }),
    defineField({
      name: 'specs',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'label', title: 'Technische specificatie', type: 'string' }),  // "Bereik"
          defineField({ name: 'value', title: 'Waarde', type: 'string' }),  // "tot 3 km"
        ],
      })],
    }),
    defineField({ name: 'featured', type: 'boolean', initialValue: false }),
    defineField({ name: 'seo', type: 'seo' }),
  ],
  preview: { select: { title: 'name', subtitle: 'category.title', media: 'images.0' } },
})