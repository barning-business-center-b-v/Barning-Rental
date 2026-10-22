# Code review: barningrental.nl (pre-launch)

Branch: `code-cleanup` · Audit date: 2026-10-22 · Phase 1 (read-only audit)

How I checked: read every tracked source file, ran `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm audit`, `npm outdated`, `npx knip`,
queried the Sanity dataset (read-only, public CDN) for product/SEO data and redirect targets, and checked the running dev server
(computed fonts, headings, `<main>` count, response headers, mobile width 360px).

## Baseline

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ passes (`strict: true` is on) |
| `npm run lint` | ❌ **8 errors, 9 warnings** (4× `no-explicit-any`, 2× unescaped `'`, 1× `set-state-in-effect`, unused imports, `aria-pressed` on `<li>`) |
| `npm run build` | ✅ passes. `/huren` and `/mijn-aanvraag` are **static with no revalidate**; `/huren/[product]` is fully dynamic |
| `npm audit` | ❌ 29 vulns (1 critical, 20 high). The critical one is in **`next@16.3.5`** itself. Most of the rest come from `sanity` CLI and `shadcn` (dev/Studio only) |
| knip | 5 unused source files, 13 unused exports, 4 unused types (details below) |
| Redirects | ✅ all 7 `/huren/<slug>` targets in `redirects.ts` exist in Sanity |

Legend: each item is `file:line`: problem, then **→** the fix I suggest. Category tags: `[bug]` `[next]` `[sec]` `[ts]` `[sanity]` `[quality]` `[a11y]` `[perf]` `[seo]` `[css]` `[config]`

---

## 🔴 Blocker

1. `[sec]` **package.json:22**: `next@16.3.5` falls in the range of a *critical* advisory (RCE in `next/og`) and several high ones (SSRF in the image optimizer, ISR cache poisoning). **→** Bump `next` and `eslint-config-next` to `16.4.2` (same major). This is a version bump, not a new dependency.
2. `[sec]` **app/api/send/route.ts:106, 112**: the route returns the raw Resend/Sanity `error` object to the browser (`Response.json({ error })`), which leaks internals. **→** Log it on the server and return a generic `{ error: "send_failed" }`.
3. `[sec]` **app/api/send/route.ts:60-67**: unknown slugs are accepted and copied into the email as the product name (`name: product?.name ?? item.slug`). Because the confirmation goes to *any* email address the client provides, an attacker can send arbitrary text from your domain. **→** Reject the request (400) if any slug is not in Sanity, and never echo a raw slug.
4. `[sec]` **lib/inquiry-schema.ts:70-107**: there are no upper bounds on `name`, `street`, `city`, `slug`, the number of `items` or `quantity`, so one request can produce a huge email. **→** Add `.max()` limits (for example 100/200 characters, 50 items, quantity ≤ 999) and reject control characters in the fields used for the subject.
5. `[sec]` **app/api/send/route.ts:22**: rate limiting is missing (Turnstile is the only protection). **→** See *Needs a decision* (Vercel WAF rule vs. a new dependency).
6. `[bug][next]` **app/(site)/huren/page.tsx** and **app/(site)/mijn-aanvraag/page.tsx**: the build prerenders both pages statically with no `revalidate`, so new products and price changes in the Studio **only appear after a redeploy**. The `/mijn-aanvraag` summary can show *old* prices while `/api/send` emails *current* ones. **→** Add `export const revalidate = 60`, as `/` and `/referenties` already have.
7. `[bug]` **app/components/products/product-filters.tsx:35**: every category filter shows the hard-coded count **"6"**. **→** Pass the real count per category, or remove the badge.
8. `[bug][css]` **app/layout.tsx:13**: the Inter variable is declared as `--font--inter` (double dash), but `globals.css:78` reads `--font-inter`. I confirmed in the browser that body text renders in the system font stack, while Inter is still preloaded (wasted bytes). **→** Rename it to `--font-inter`. This *changes the visible font* (see *Needs a decision*).
9. `[seo]` `app/robots.ts` and `app/sitemap.ts` are missing; `/robots.txt` and `/sitemap.xml` return 404. That matters for the migration from Rentpro. **→** Add both. The sitemap should list static routes plus product slugs from Sanity; robots should disallow `/studio`, `/api`, `/mijn-aanvraag`.
10. `[seo][bug]` **app/(site)/keuzehulp/page.tsx**, **maatwerk/page.tsx**, **veelgestelde-vragen/page.tsx**: these are live, indexable stub pages (a bare `<h2>`/`<h1>`, no `<h1>` on two of them), with a canonical URL and nothing linking to them. **→** See *Needs a decision* (noindex, remove, or build).

## 🟠 Should fix

### Correctness and bugs
- `[bug]` **app/(site)/huren/[product]/page.tsx:91** and **sanity/schemaTypes/product.ts:12**: `price` is optional in the schema but typed as `number`, so a product without a price shows "€ NaN". **→** Add `validation: r => r.required().min(0)` and handle `null`.
- `[bug]` **app/api/send/route.ts:13, 89-97**: `RESEND_API_KEY`, `MAIL_FROM` and `MAIL_TO` are used with `!`. A missing variable in Vercel fails at send time with an unclear error. **→** Check them at the start of the request, log the missing name, and return a generic 500.
- `[bug]` **lib/turnstile.ts:35-44**: if `TURNSTILE_HOSTNAMES` is empty or doesn't include the preview/production host, *every* submission gets a 403 ("botcheck"), with nothing logged. **→** Log a clear server warning when the list is empty or the hostname doesn't match (and add it to the env checklist).
- `[bug]` **lib/inquiry-context.tsx:50**: the JSON from `localStorage` is trusted without checking its shape (a corrupt value gives items without `quantity` and `NaN` totals). It is also lint error `react-hooks/set-state-in-effect`. **→** Validate it with a small zod schema and read it through a lazy initializer or `useSyncExternalStore`.
- `[bug]` **app/(site)/over-ons/page.tsx:99, 115**: internal links use relative `href="referenties"` / `"contact"` with `target="_blank"`, which opens your own pages in a new tab. **→** Use `/referenties` and `/contact` and drop the `target`.
- `[bug]` **app/(site)/over-ons/page.tsx:42-95**: external links use `http://`, `target="_blank"` without `rel="noopener noreferrer"`, and have no "(opent in een nieuw venster)" hint. **→** Switch to `https://`, add `rel`, and reuse a `NewWindowHint` component like the one in referenties.
- `[bug]` **app/components/service-bar.tsx:8**, **homepage/maatwerk.tsx:25**, **over-ons/page.tsx:109**: the phone number and hours are hard-coded instead of coming from `company`. The service-bar number isn't clickable and over-ons uses `tel:070-…` instead of E.164. **→** Use `company.phone.href/display` and `company.openingHours`.
- `[bug]` **app/components/homepage/wat-doen-wij.tsx:26, 29**: copy typos: a stray "vloten." after "klaar voor gebruik." and "accesoires". The product card and product page also say "exl. BTW" (**product-card.tsx:57**, **[product]/page.tsx:93**). **→** Fix them to "accessoires" and "excl. BTW" and remove "vloten.". These are clear typos, but they are copy, so I'll confirm before changing.

### Next.js App Router
- `[next]` **app/(site)/huren/[product]/page.tsx**: there's no `generateStaticParams` or `revalidate`, so Sanity is called on every request. **→** Add `revalidate = 60` and `generateStaticParams` from the product slugs.
- `[next]` `app/(site)/error.tsx` is missing. If Sanity is down, visitors get the default English error screen. **→** Add a Dutch error boundary with a "probeer opnieuw" button and contact details.
- `[next][seo]` `app/not-found.tsx` is missing. I checked `/bestaat-niet`: it shows the English "404" page under the default title. **→** Add a Dutch not-found page with links to `/huren` and `/contact`.
- `[next]` **app/(site)/over-ons/page.tsx:36**: the `priority` prop is deprecated in Next 16. **→** Use `preload` (or `fetchPriority="high"`, as the home hero does).
- `[next]` **app/components/mijn-aanvraag/product-order-card.tsx:5** and **summary.tsx:5**: two untyped queries on the same page fetch the same product list. **→** Use one typed query in `sanity/lib/queries.ts`, wrapped in React `cache()`, and pass the data to both.

### Security
- `[sec]` **next.config.ts**: no security headers are set, and `x-powered-by: Next.js` is sent. **→** Add `poweredByHeader: false` and a `headers()` block with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, and a minimal `Permissions-Policy`. CSP is under *Needs a decision*.
- `[sec]` **app/api/send/route.ts:99**: the email subject contains `inquiry.company || inquiry.name` without a check for control characters. Resend uses JSON, so this isn't header injection, but CR/LF can still mangle the subject. **→** Covered by the schema change in Blocker 4.
- `[sec]` **lib/inquiry-schema.ts:56-60**: there's no maximum rental period (an end date in 2099 is accepted), so `days` can get absurdly large. **→** Cap it, for example at an end date ≤ start + 365 days.
- ✅ Checked and fine: the `NEXT_PUBLIC_` vars are the Sanity project/dataset/apiVersion and the Turnstile *site* key, all public by design. The Resend key, Turnstile secret and mail addresses are server-only. No Sanity token exists in the code. The JSON-LD `dangerouslySetInnerHTML` (**contact/page.tsx:67**) escapes `<` and uses only static data. The email template escapes user input through React. Prices come from Sanity, never from the client.

### TypeScript
- `[ts]` `image?: any` appears in **app/(site)/huren/page.tsx:17**, **components/homepage/featured-products.tsx:9**, **products/product-card.tsx:13**, **products/types.ts:5** and **mijn-aanvraag/inquiry-list.tsx:11**. **→** Use `SanityImageSource & { alt?: string }`.
- `[ts]` The `Product` type is defined **5 times** (huren page, featured-products, product-card, products/types.ts, inquiry-list). **→** Define it once in `sanity/lib/queries.ts` next to its query, as the referentie types are.
- `[ts]` These `client.fetch` calls have no result type: **product-order-card.tsx:5**, **summary.tsx:5**, and **api/send/route.ts:56** (annotated on the variable, not the call). **→** Use `client.fetch<T>(QUERY)` with `defineQuery`.

### Sanity
- `[sanity]` The GROQ queries are inline strings spread over 6 files, and only the referentie queries use `defineQuery`. **→** Move them all to `sanity/lib/queries.ts`.
- `[sanity]` **[product]/page.tsx:36**: the query fetches all `images` but the page only uses `[0]`. **→** Fetch `"image": images[0]{..., asset->{_id, metadata{lqip}}}`, which also allows a blur placeholder.
- `[sanity]` **sanity/schemaTypes/product.ts:11-14**: the title "Category" is English among Dutch labels, a leftover comment says `// e.g. Motorola`, the `summary` title is lowercase, and `weekend_price` and `specs` aren't used anywhere. **→** Tidy the labels; whether to keep the unused fields is under *Needs a decision*.
- `[sanity]` **sanity/structure.ts:11**: a comment refers to `scripts/seed-referenties.ts`, which doesn't exist. **→** Update the comment.

### Code quality / dead code
- `[quality]` Unused files: `app/components/homepage/contact-component.tsx`, `app/components/products/go-to-product-page-button.tsx` (has a TODO and a `console.log`), `app/components/products/product/spedifications.tsx` (misspelled name, test content, only imported in a commented-out line), `components/ui/navigation-menu.tsx`, `sanity/lib/live.ts`. **→** Delete them.
- `[quality]` **products/product/add-to-cart-button.tsx:23**: a leftover `console.log("added to cart:", slug)`. **→** Remove it.
- `[quality]` Unused imports (lint warnings): **(site)/page.tsx:2**, **over-ons/page.tsx:2**, **products/hero.tsx:1-2**, **[product]/page.tsx:11**, **inquiry-list.tsx:5-6**. **→** Remove them.
- `[quality]` **products/hero.tsx:19-33**: a commented-out "keuzehulp" block. **[product]/page.tsx:101-105**: an empty `my-16` div holding a TODO comment. **→** Remove both, and track them as issues instead.
- `[quality]` **api/send/route.ts:2**: `import process from "process"` isn't needed. **→** Remove it.
- `[quality]` `formatPrice` is duplicated in **product-card.tsx:20** and **[product]/page.tsx:27**, while `formatEuro` already exists in `lib/price.ts`. **→** Use `formatEuro`.
- `[quality]` `cn` is imported directly from `"cn"` in some files and through `@/lib/utils` in others (add-to-cart-button). **→** Use `@/lib/utils` everywhere (the shadcn alias).
- `[quality]` Unused exports (knip): `todayInNL` export, `EmailItem`, `CustomerInfoInput`, `CustomerInfo`, `ReferentieLogo`. **→** Un-export them. The unused shadcn sub-exports can stay.
- `[quality]` Lint error: unescaped `'` in **over-ons/page.tsx:53-54** ("veiligheidsregio's", "brandweerauto's"). **→** Use `&apos;` or `’`.

### Accessibility
- `[a11y]` **Nested `<main>`**: `(site)/layout.tsx:13` already wraps every page in `<main>`, and `/huren`, `/huren/[slug]`, `/mijn-aanvraag` and `/over-ons` add a second one (2 `<main>` elements, confirmed in the browser). **→** Use `<div>` in those pages.
- `[a11y]` **Two `<h1>` on a page**: on `/`, the hero (`hero/hero.tsx:14`) and "Ons aanbod" (`homepage/featured-products.tsx:31`). On `/huren`, the hero (`products/hero.tsx:10`) and a lowercase "huren" (`products/product-catalog.tsx:27`). **→** Make the second one an `<h2>`, or remove it on /huren.
- `[a11y]` Heading order: `homepage/clients-section.tsx:20` is an `<h3>` with no `<h2>` before it. `[product]/page.tsx:91` puts the price in an `<h3>`. **→** Use `<h2>` for the first, and `<p>` for the price.
- `[a11y]` **A link inside a button** (`<button><a>`), which gives two tab stops and is invalid HTML: `hero/hero.tsx:22` and `navbar/navbar.tsx:26`. **→** Render the `Link` styled as a button (`Button render={<Link …/>}` or `buttonVariants()`).
- `[a11y]` **products/product-filters.tsx:19-33**: `aria-pressed` is on the `<li>` and `<span>` (lint warning) as well as the `<button>`. **→** Keep it only on the `<button>` and style the parent with `has-aria-pressed:`.
- `[a11y]` **products/product-card.tsx:31-50**: the image and the title are two links to the same page, and the image's alt repeats the title. **→** Hide the image link from assistive tech (`tabIndex={-1} aria-hidden`), or wrap the card in one link.
- `[a11y]` Contrast: `text-purple` (#8b7fe0) on white is about 3.3:1, which fails AA for body text (over-ons links, the product category label, over-barning link). The active/hover nav link `text-purple-deep` on navy is about 3:1. The `bg-sky-100 text-sky-500` badge in inquiry-list is about 2.5:1. **→** Use `text-purple-deep` on light backgrounds, a lighter purple on navy, and a darker badge text.
- `[a11y]` `<section>` is used as an inline text wrapper: `product-card.tsx:53-57` and `[product]/page.tsx:92-93`. **→** Use `<span>`.

### Performance
- `[perf]` **products/product-card.tsx:34**: an `<Image fill>` without `sizes` defaults to 100vw, so phones download images about 2–4× too large in a 2-column grid. **→** Use `sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"`.
- `[perf]` **[product]/page.tsx:82**: `urlFor(mainImage).url()` requests the full-size original from Sanity. **→** Use `.width(952).fit("max")` and add `sizes`.
- `[perf]` Inter is loaded but not used (see Blocker 8), and Fraunces loads 3 weights. **→** Fix the variable name, and check which weights are actually used (the headings use only 500).
- `[perf]` `inquiry-list.tsx:41`: the query fetches `image`, but a navy placeholder `<div>` is rendered instead. **→** Either render the image or drop the field from the query (see *Needs a decision*).

### SEO / launch
- `[seo]` **app/layout.tsx:17-30**: there's no default OG image or Twitter card, and the description is very short ("Uw partner in tijdelijke communicatie"). **→** Add `app/opengraph-image.(jpg|png)`, `twitter: { card: "summary_large_image" }`, and a fuller description.
- `[seo]` Titles and descriptions are spread over 9 page files. **→** Move them to one `lib/seo.ts` (easy to move to Sanity later) and import them in each `metadata`.
- `[seo]` **[product]/page.tsx:57**: no product in Sanity has a `summary`, so product pages fall back to the root description. **→** Use a fallback: `` `${name} huren bij Barning Rental…` ``.
- `[seo]` JSON-LD is only on `/contact`. **→** Add `Organization` on the root and a `Product`/`Offer` per product page (nice to have, but cheap).
- ✅ `lang="nl"`, the title template, `metadataBase`, canonicals on all public pages, and `noindex` on `/mijn-aanvraag` and `/studio` are correct. Only the Sanity `seo.noIndex` flag can ship a `noindex`, and it is `false` on every product.

### Config / hygiene
- `[config]` `.env.example` is missing, and `.gitignore` uses `.env*`, which would also ignore it. **→** Add `.env.example` with all 9 variables, and add `!.env.example` to `.gitignore`.
- `[config]` **package.json**: `shadcn` is a runtime dependency. It's only needed at build time (for `globals.css`) and pulls `@modelcontextprotocol/sdk` and `hono` into the production tree. **→** Move it to `devDependencies`.
- `[config]` `npm audit fix` (without `--force`) fixes `sharp`, `vite`, `source-map-js` and others. **→** Run it after the Next bump, then rebuild. Leave the `sanity` items (Studio CLI only, and the fix needs a breaking downgrade).
- `[config]` **README.md** is still the create-next-app boilerplate (it mentions Geist and `app/page.tsx`). **→** Replace it with project setup notes: env vars, Studio at `/studio`, the redirect scripts.
- `[config]` package.json has no `typecheck` script, and `scripts/verify-redirects.ts` has no npm script. **→** Add `"typecheck": "tsc --noEmit"` and `"verify:redirects"`.

## 🟡 Nice to have

- `[css]` Repeated class clusters: `focusRing`/`textLink` are copied in `contact/page.tsx:12-14` and `referenties/page.tsx:35-37`. The navy CTA block is duplicated (`contact:80-100`, `referenties:236-255`). The eyebrow label `text-label font-semibold uppercase tracking-wide text-text-soft` appears 6 times. The image block in `homepage/maatwerk.tsx:29` and `over-barning.tsx:9` is identical. **→** Extract `TextLink`, `CtaBanner`, `Eyebrow` and `SectionImage`.
- `[css]` Inconsistent containers: most pages use `max-w-7xl px-6 lg:px-8`, but `/huren` uses `max-w-6xl px-4`, the navbar has no max-width, and the service bar uses `max-w-8xl`, which doesn't exist in Tailwind v4 by default and does nothing. **→** Use one `Container` component or utility.
- `[css]` **product-filters.tsx:22, 33**: hard-coded hex colors (`#232752`, `#5B5D74`, …) duplicate the tokens, and there are typos `border-trasparent` and `bg:white` (no effect). **over-barning.tsx:32** has an invalid class `text-decoration-line: underline`. **→** Use `navy`, `text-soft`, `line` and `underline`.
- `[css]` **globals.css:42-71, 148-181**: unused shadcn tokens (`chart-*`, `sidebar-*`) and a `.dark` theme with no dark mode. Also, `body { font-family }` (line 195) duplicates `@layer base`. **→** Prune them.
- `[css]` `<br />` is used for spacing in `homepage/maatwerk.tsx:20` and `over-barning.tsx:30`. **→** Use margin (`mt-4`/`space-y-4`).
- `[quality]` Empty `<>…</>` wrappers around a single child in footer, maatwerk, over-barning, service-bar, featured-products, summary, huren page, product-card. **→** Remove them.
- `[quality]` **product-card.tsx:30**: `key` on `<Card>` inside the component has no effect. **→** Remove it.
- `[a11y]` **delivery-field.tsx:19**: `role="radiogroup"` on a `<fieldset>` of native radios is redundant. **→** Remove it.
- `[sanity]` **referenties queries**: `metadata { dimensions }` is fetched but not used. **→** Drop it, or use it for `width`/`height` instead of `fill`.
- `[seo]` Only `favicon.ico` exists. **→** Add `app/icon.png` and `app/apple-icon.png`.
- `[seo]` The Sanity Studio is publicly reachable at `/studio` (login is still required, and it's noindex). That's fine, but disallow it in robots.
- `[perf]` `body` has `suppressHydrationWarning`. That's fine for browser extensions, but it can hide real mismatches in children. **→** Keep it with a comment explaining why.

---

## ❓ Needs a decision

1. **Rate limiting `/api/send`.** Option A (no dependency): a Vercel Firewall rate-limit rule on `POST /api/send`, for example 5 per 10 minutes per IP. Option B: `@upstash/ratelimit` plus Redis (a new dependency, needs your OK). I recommend A.
2. **Inter font fix.** Fixing the variable changes body text from the system font to Inter on every page. I assume Inter was intended. OK to apply?
3. **Stub pages** `/keuzehulp`, `/maatwerk`, `/veelgestelde-vragen`: (a) delete them before launch (my suggestion, since nothing links to them), (b) keep them but `noindex` and leave them out of the sitemap, or (c) fill them in.
4. **"het formulier op onze contactpagina"** (`over-ons/page.tsx:112`, `homepage/maatwerk.tsx:25`): `/contact` has no form. Should the copy point to `/mijn-aanvraag` or email, or should a contact form be added?
5. **Copy typos** ("exl. BTW", "accesoires", the stray "vloten."). OK to fix? These are text changes, though clearly mistakes.
6. **Inconsistent company age:** "SINDS 1980" (hero), "bijna 40 jaar" (over-barning), "meer dan dertig jaar" (over-ons). Which is correct?
7. **Content Security Policy:** it needs allow-lists for Turnstile, the OpenStreetMap iframe, Vercel Analytics, the Sanity CDN, and the Studio (which needs `unsafe-eval`). I suggest shipping it as `Content-Security-Policy-Report-Only` first. OK?
8. **Unused schema fields** `weekend_price` and `specs` on product: keep them for later, or remove them? Pricing currently counts weekend days at the normal day rate.
9. **Inquiry list thumbnail:** the image is fetched but a navy square is shown. Render the real product image?
10. **Privacy statement / terms:** the form collects personal data, but there's no privacy page, and `/voorwaarden` redirects to `/`. A privacyverklaring is expected under the AVG. Who will provide the text?
11. **Confirmation email wording:** "Uw aanvraag is bevestigd" and "de door u gehuurde artikelen" read like a confirmed booking, when it's only an inquiry. Should it be reworded?
12. **`next` 16.3.5 → 16.4.2** (Blocker 1): this is a minor bump within v16. I'll do it in its own commit unless you'd rather do it yourself.

---

## Pre-launch content in Sanity (not code)
- 5 of 7 products share the same SEO title, which also has a typo: "communicatie**apperatuur** huren voor evenementen". Each needs its own title.
- No product has a `summary`, so there's no meta description.
- The image alt of "Portobox 600 serie LTE" says "portobox **400** serie".

---

# Phase 2: What was done (2026-10-22)

Decisions taken (answers to *Needs a decision*):

1. Rate limiting: a Vercel Firewall rule, so no new dependency (see the checklist).
2. Fix the Inter font: yes.
3. Delete the stub pages: yes.
4. Point to email instead of a contact form: yes.
5. Fix copy typos: yes.
6. "Sinds 1980" is the correct company age.
7. CSP: report-only first.
8. Keep the `weekend_price` and `specs` fields.
9. Show the real thumbnail in the inquiry list: yes.
10. Privacy link: to https://barningtelecom.nl/privacy-statement/.
11. Reword the confirmation email as an inquiry: yes.
12. Bump Next to 16.4.2: yes.

**End state:** `tsc --noEmit` ✅ · `npm run lint` ✅ 0 errors, 0 warnings (was 8 errors, 9 warnings) · `npm run build` ✅ · `npm audit`: 0 critical (was 1). The remaining 23 issues (17 of them in production dependencies) all come in through the `sanity` package's Studio/CLI dependencies; the fix requires `--force` and a breaking Sanity downgrade.

## Fixed, with commits

### Step 1: Blockers and security
| Commit | What |
|---|---|
| `195157b` | Next 16.3.5 → 16.4.2 (critical advisory), plus a non-breaking `npm audit fix` (sharp, vite, …) |
| `4062bc7` | `/api/send`: generic error responses, checks for missing env vars, only known Sanity products go into the email, length/count/period limits, control characters rejected; logs when Turnstile hostnames are empty or don't match |
| `8293f71` | `revalidate = 60` on `/huren`, `/mijn-aanvraag` and `/huren/[product]`, and `generateStaticParams` for products |
| `38235dc` | Real product counts in the category filters (was a hard-coded "6") |
| `4670b8e` | Inter font actually applied (CSS variable name) |
| `39728a0` | Security headers (nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy, HSTS), `poweredByHeader: false`, report-only CSP |
| `b8bcdf5` | Removed the `/keuzehulp`, `/maatwerk` and `/veelgestelde-vragen` stubs |
| `797cb5b` | This review |

### Step 2: Dead code
| Commit | What |
|---|---|
| `ee55b6f` | Deleted 5 unused files (contact-component, go-to-product-page-button, spedifications, navigation-menu, sanity/lib/live) |
| `a14f616` | Removed unused imports, the leftover `console.log` and commented-out TODO blocks |
| `6e608d7` | Removed `export` from symbols only used locally |
| `3312729` | `shadcn` moved to devDependencies |

### Step 3: TypeScript
| Commit | What |
|---|---|
| `890276e` | Product GROQ queries and types centralized in `sanity/lib/queries.ts` (`defineQuery`); every `any` removed; typed `client.fetch`; `/mijn-aanvraag` fetches the products once; price may be null |
| `f6804bb` | Sanity schema: price is required and ≥ 0 |
| `f0d20f5` | Saved inquiry validated with zod and read through `useSyncExternalStore` (fixes the lint error; also syncs across tabs) |
| `973bf0f` | Lint: escaped apostrophes |

### Step 4: Duplication and structure
| Commit | What |
|---|---|
| `07f7a65` | `styles.ts` (`textLink`, `eyebrow`), `CtaBanner`, `NewWindowHint` |
| `52c2ac2` | `SectionImage` on the homepage |
| `b4403c1` | `add-to-cart-button` out of the `product/` subfolder; `cn` imported the same way everywhere |
| `6a8ae1c` | Single-child fragment wrappers removed |

Rendered markup of all 7 pages was confirmed identical before and after step 4.

### Step 5: Accessibility, performance, content
| Commit | What |
|---|---|
| `c71afe0` | One `<main>` and one `<h1>` per page, heading order fixed, no links inside buttons, navbar contrast |
| `5f16282` | `ProductPrice` component ("excl. BTW"), image `sizes` and a 952px source on the product page, filter `aria-pressed` and color tokens, duplicate image link on cards hidden from assistive tech |
| `0ec7c85` | Real thumbnails in the inquiry list |
| `eee7ac5` | Typos fixed; "sinds 1980"; email instead of the non-existent contact form; phone and hours from `company.ts`; external links on https with `rel` and a new-window hint; over-ons hero `priority` → `preload` |
| `da80714` | "Privacyverklaring" link in the footer |
| `f6c7bc7` | Inquiry email worded as "aanvraag ontvangen", not as a confirmed rental |

### Step 6: SEO and launch readiness (your step-6 commits; no hashes yet)
- `lib/seo.ts`: all titles and descriptions in one place, plus a `pageMetadata()` helper for canonical, OpenGraph and robots. This makes it easy to move them to Sanity later.
- Each page gets `og:url`, `og:image` (a generated `app/opengraph-image.tsx`; product pages use the product photo) and `twitter:card`.
- Product pages fall back to a generated description when Sanity has none.
- `app/sitemap.ts` lists the static pages plus all products that aren't noindex, and revalidates hourly. `app/robots.ts` disallows `/studio` and `/api/` and points to the sitemap.
- Dutch 404 pages: `app/not-found.tsx` covers unknown URLs, with the navbar and footer through the new `SiteChrome` component. `app/(site)/not-found.tsx` covers unknown products.
- `app/(site)/error.tsx`: a Dutch error page with a retry button and contact details.
- `.env.example` with all 9 variables, plus `!.env.example` in `.gitignore`.

## Skipped or changed from the plan, and why

- **Rate limiting in code:** you chose a Vercel Firewall rule (see the checklist), because a code solution needs a new dependency.
- **CSP enforcing:** it is report-only for now. In production, check the browser console for violations, then rename the header in `next.config.ts` to `Content-Security-Policy`.
- **`role="radiogroup"` on the delivery fieldset:** kept. I first called it redundant, but `aria-required`/`aria-invalid` are only valid there because of that role.
- **The visible "huren" heading above the grid on /huren:** it's now an `<h2>`, but the text is unchanged because removing it would change the page. → *Still open, see below.*
- **Unifying containers** (`max-w-6xl` on /huren vs `max-w-7xl` elsewhere, `max-w-8xl` in the service bar): not done, because it would change the layout.
- **Product/Offer JSON-LD:** not added. A per-day rental price excl. BTW doesn't fit Google's Offer model well, so it isn't worth the risk of rich-result errors.
- **`global-error.tsx`:** not added. The root layout has no data fetching, so the `(site)/error.tsx` boundary covers the realistic failures.
- **The Fraunces weights** (400/500/600) are all still in use.
- **README boilerplate**, an extra `typecheck`/`verify:redirects` npm script, and pruning unused shadcn CSS tokens: cosmetic, so left out of this cleanup.
- **`lib/utils.ts`** stays (with a comment) because `components.json` points to it for the shadcn CLI. knip will keep reporting it.
- **`npm audit` Sanity items:** the only fix is `--force` with a Sanity downgrade. They affect the Studio/CLI, not the public site.

## Still open (needs a decision or content)

- **/huren:** remove the lowercase "huren" heading above the product grid?
- **Tone:** the page descriptions for `/huren` and `/mijn-aanvraag` say "je", while the rest of the site says "u". Align them? (Text is in `lib/seo.ts`.)
- **Sanity content:**
  - 5 of 7 products share the same SEO title, which has a typo ("communicatie**apperatuur**").
  - No product has a `summary`, so the generated fallback description is used.
  - The "Portobox 600 serie LTE" image alt says "400 serie".
  - Every existing product now needs a price before it can be published again (the new validation).
- **`company.emailResponseTime`** is still `null` (TODO in `lib/company.ts`).

## Pre-launch checklist (manual)

**Vercel**
- [ ] Set all variables from `.env.example` for **Production and Preview**. `TURNSTILE_HOSTNAMES` must include `www.barningrental.nl`, `barningrental.nl` and, if Turnstile is used there, the preview domain. If it's missing, every inquiry fails (it is logged).
- [ ] `MAIL_FROM` uses a domain verified in Resend (SPF/DKIM records in DNS); send a test inquiry and check both emails (customer and Barning) arrive and aren't marked as spam.
- [ ] Add a Firewall rate-limit rule: `POST /api/send`, about 5 requests per 10 minutes per IP.
- [ ] Add `https://www.barningrental.nl` (and the preview URL) to the Sanity project's CORS origins, so the Studio at `/studio` works on production.

**DNS and domain**
- [ ] Point `barningrental.nl` and `www` to Vercel, with one of them redirecting to the other. `company.url` and the canonical URLs use **www**, so redirect the apex to www.
- [ ] Check that HTTPS certificates are issued for both hosts.
- [ ] Lower the DNS TTL a day before the switch, so you can roll back quickly.

**Redirects from the old Rentpro site**
- [ ] After deploying, run `node scripts/verify-redirects.ts https://www.barningrental.nl` (all 61 old URLs plus the catch-alls).
- [ ] In Google Search Console: verify the domain, submit `https://www.barningrental.nl/sitemap.xml`, and watch "Pages → Not found (404)" for old URLs that are missing from `docs/redirects/mapping.csv` during the first weeks.

**Real-device testing**
- [ ] iOS Safari and Android Chrome:
  - [ ] Navigation menu.
  - [ ] Add a product and change quantities.
  - [ ] Date picker: weekends disabled, at least one week ahead.
  - [ ] The Turnstile widget.
  - [ ] Sending a real inquiry.
- [ ] Desktop: keyboard-only through the inquiry form, and a screen reader spot check (VoiceOver or NVDA).
- [ ] After launch, check the browser console for CSP report-only violations, then switch the CSP to enforcing.
- [ ] Share preview: paste a product URL and the homepage into WhatsApp, LinkedIn or Slack, and check the image and title.

**Content**
- [ ] Fix the Sanity SEO titles, summaries and alt texts listed above.
- [ ] Have Barning read through all the copy (especially the reworded confirmation email).
