import { type SchemaTypeDefinition } from 'sanity'
import { category } from './category'
import { product } from './product'
import { seo } from './seo'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [category, product, seo],
}
