import { type SchemaTypeDefinition } from 'sanity'
import { category } from './category'
import { product } from './product'
import { referentie } from './referentie'
import { referentiesPagina } from './referentiesPagina'
import { seo } from './seo'

// Document types that may only exist once. The structure shows them as a single item,
// and sanity.config.ts hides "create new", "duplicate" and "delete" for them.
export const singletonTypes = new Set(['referentiesPagina'])

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [category, product, referentie, referentiesPagina, seo],
}
