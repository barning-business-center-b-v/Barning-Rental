import type {StructureResolver} from 'sanity/structure'

import {singletonTypes} from './schemaTypes'

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      // Singleton: open the one fixed document directly instead of showing a list.
      // The documentId must match the _id used in scripts/seed-referenties.ts.
      S.listItem()
        .title('Referentiespagina')
        .id('referentiesPagina')
        .child(S.document().schemaType('referentiesPagina').documentId('referentiesPagina')),
      S.divider(),
      // All other document types, minus the singletons
      ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? '')),
    ])
