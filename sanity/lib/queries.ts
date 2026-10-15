import { defineQuery } from 'next-sanity'

// ---- Referenties ----

export type ReferentieLogo = {
  asset: {
    _id: string
    url: string
    metadata: { dimensions: { width: number; height: number; aspectRatio: number } }
  } | null
  alt: string | null
} | null

export type Referentie = {
  _id: string
  name: string
  slug: string | null
  logo: ReferentieLogo
  shortDescription: string | null
  longDescription: string | null
  url: string | null
  extraLinks: { _key: string; label: string | null; href: string | null }[] | null
  stats: { _key: string; value: string | null; label: string | null }[] | null
  featured: boolean | null
}

// Fields can be null when an editor saves an incomplete draft-turned-published doc,
// so the types above are deliberately nullable and the page handles missing values.
export const REFERENTIES_QUERY = defineQuery(`*[_type == "referentie"] | order(order asc) {
  _id,
  name,
  "slug": slug.current,
  logo { asset->{ _id, url, metadata { dimensions } }, alt },
  shortDescription,
  longDescription,
  url,
  extraLinks,
  stats,
  featured
}`)

export type ReferentieLogoItem = Pick<Referentie, '_id' | 'name' | 'logo'>

// First five referenties for the logo strip on the homepage
export const REFERENTIE_LOGOS_QUERY = defineQuery(`*[_type == "referentie" && defined(logo.asset)] | order(order asc) [0...5] {
  _id,
  name,
  logo { asset->{ _id, url, metadata { dimensions } }, alt }
}`)

export type ReferentiesPagina = {
  title: string | null
  intro: string | null
  seoDescription: string | null
  ctaTitle: string | null
  ctaText: string | null
  ctaLabel: string | null
  ctaHref: string | null
} | null

export const REFERENTIES_PAGINA_QUERY = defineQuery(`*[_type == "referentiesPagina"][0] {
  title,
  intro,
  seoDescription,
  ctaTitle,
  ctaText,
  ctaLabel,
  ctaHref
}`)
