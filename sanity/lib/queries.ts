import { defineQuery, type PortableTextBlock } from 'next-sanity'
import type { SanityImageObject } from '@sanity/image-url'
import type { RentalPrices } from '@/lib/price'

// ---- Products ----

export type ProductImage = SanityImageObject & { alt?: string | null }

export type ProductCategory = { title: string; slug: string }

/** A product as shown in the catalog, cards and the inquiry list. */
export type ProductListItem = {
  name: string
  slug: string
  // Per day, excl. BTW. Null when an editor left it empty.
  price: number | null
  image: ProductImage | null
  category: ProductCategory
}

export const PRODUCTS_QUERY = defineQuery(`*[_type == "product"] | order(category->order asc, name asc){
  name,
  "slug": slug.current,
  price,
  "image": images[0],
  "category": category->{ title, "slug": slug.current }
}`)

export const FEATURED_PRODUCTS_QUERY = defineQuery(`*[_type == "product" && featured == true] | order(category->order asc, name asc){
  name,
  "slug": slug.current,
  price,
  "image": images[0],
  "category": category->{ title, "slug": slug.current }
}`)

/** A product on /mijn-aanvraag, with every price its total needs. */
export type InquiryProduct = ProductListItem & RentalPrices

// PRODUCTS_QUERY plus the other rental prices, in the order the inquiry list has always shown them
export const INQUIRY_PRODUCTS_QUERY = defineQuery(`*[_type == "product"]{
  name,
  "slug": slug.current,
  price,
  succeeding_day_price,
  weekend_price,
  week_price,
  "image": images[0],
  "category": category->{ title, "slug": slug.current }
}`)

export type ProductDetail = {
  name: string
  category: string | null
  images: ProductImage[] | null
  body: PortableTextBlock[] | null
  price: number | null
  succeeding_day_price: number | null
  weekend_price: number | null
  week_price: number | null
  summary: string | null
  seo: { title?: string; description?: string; noIndex?: boolean } | null
}

export const PRODUCT_QUERY = defineQuery(`*[_type == "product" && slug.current == $slug][0]{
  name,
  "category": category->title,
  images,
  price,
  succeeding_day_price,
  weekend_price,
  week_price,
  summary,
  seo,
  body
}`)

export const PRODUCT_SLUGS_QUERY = defineQuery(
  `*[_type == "product" && defined(slug.current)].slug.current`,
)

// Indexable products for sitemap.xml
export const SITEMAP_PRODUCTS_QUERY = defineQuery(`*[_type == "product" && defined(slug.current) && seo.noIndex != true]{
  "slug": slug.current,
  _updatedAt
}`)

/** Name and prices per slug, for pricing an inquiry on the server. */
export type ProductPrice = { slug: string; name: string } & RentalPrices

export const PRODUCT_PRICES_QUERY = defineQuery(`*[_type == "product" && slug.current in $slugs]{
  "slug": slug.current,
  name,
  price,
  succeeding_day_price,
  weekend_price,
  week_price
}`)

// ---- Referenties ----

type ReferentieLogo = {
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
