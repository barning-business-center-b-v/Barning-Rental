// Turn crawl.json into docs/redirects/old-urls.csv and mapping.csv
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const [crawlPath, outDir] = process.argv.slice(2);
const crawl = JSON.parse(readFileSync(crawlPath, "utf8"));
const ORIGIN = "https://www.barningrental.nl";
const rel = (u) => (u || "").replace(ORIGIN, "");
const csv = (rows) => rows.map((r) => r.map((v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(",")).join("\n") + "\n";

// Drop assets (old Rentpro images/PDF) and non-existent language probes (404 / ignored ?lang=)
const pages = crawl.filter((r) => r.skipped !== "asset" && !(r.sources === "lang-probe") && !r.path.toLowerCase().startsWith("/error/"));

function pageType(r) {
  if (r.skipped === "robots") return /cart/i.test(r.path) ? "cart" : "account";
  if (r.path === "/") return "home";
  if (r.final_url) return "legacy-redirect";
  if (/rp__path_product/.test(r.body_class)) return "product";
  if (/rp__path_category/.test(r.body_class)) return "category";
  if (["/contact", "/klantenservice", "/bereikbaarbarning"].includes(r.path)) return "contact";
  return "info";
}

const notes = {
  "/account/login": "disallowed by robots.txt, not fetched",
  "/shoppingcart/shopcart": "disallowed by robots.txt, not fetched",
};
const oldRows = [["url", "path", "query", "status", "final_status", "final_url", "canonical", "title", "h1", "page_type", "found_via", "notes"]];
for (const r of pages) {
  let note = notes[r.path] ?? "";
  if (pageType(r) === "category" && r.html_len < 28000) note = "category appears empty (no product list)";
  oldRows.push([r.url, r.path, r.query, r.status ?? "", r.final_status ?? "", rel(r.final_url), rel(r.canonical), r.title, r.h1, pageType(r), r.sources, note]);
}
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/old-urls.csv`, csv(oldRows));

// old_path -> [new_path, confidence, reason]
const M = {
  "/": ["/", "high", "Homepage; same path on new site, no redirect needed"],
  "/contact": ["/contact", "high", "Contact page; same path on new site, no redirect needed"],
  "/overons": ["/over-ons", "high", "Over ons -> Over Ons (renamed slug)"],
  "/home/about": ["/over-ons", "high", "Legacy MVC route; old site 302s to /overons. One hop to final destination"],
  "/relaties": ["/referenties", "high", "Relaties (trouwe klanten) -> Referenties; already in next.config.ts"],
  "/klantenservice": ["/contact", "medium", "Klantenservice (customer service info) -> Contact; no dedicated service page"],
  "/home/customerservice": ["/contact", "medium", "Legacy route; old site 302s to /klantenservice"],
  "/bereikbaarbarning": ["/contact", "medium", "Bereikbaarheid (opening hours/reachability) -> Contact page with address/direct contact"],
  "/portofoons": ["/huren", "medium", "'Waarom portofoons huren?' landing page -> rental overview 'Portofoons huren'"],
  "/walkietalkie": ["/huren", "medium", "'Een walkie talkie of portofoon huren?' landing page -> rental overview"],
  "/portobox": ["/huren", "medium", "Portobox overview (covers 400 and 600 series) -> rental overview listing both"],
  "/portofoons-lokaal": ["/huren", "medium", "Category 'Portobox lokaal bereik' (new category 'Lokaal' has no own URL) -> rental overview"],
  "/communicatie--portofoons--mobilofoons": ["/huren", "medium", "Legacy category URL; old site 302s to /portofoons-lokaal. One hop to final destination"],
  "/portofoons-landelijk": ["/huren", "medium", "Category 'Portobox landelijk bereik' (new category 'Landelijk' has no own URL) -> rental overview"],
  "/verkeersregelaars": ["/huren", "medium", "Category 'Verkeersregelaars uitrusting' (new category 'Uitrusting' has no own URL) -> rental overview"],
  "/spreeksleuteltbv400-serie": ["/huren/spreeksleutel-t-b-v-400-serie", "high", "Same product: Spreeksleutel t.b.v. 400 serie"],
  "/spreeksleutel-tbv-600-serie": ["/huren/spreeksleutel-t-b-v-600-serie", "high", "Same product: Spreeksleutel t.b.v. 600 Serie"],
  "/portobox400serie10radiosinflightcase": ["/huren/portobox-400-serie-10-radio-s-in-flightcase", "high", "Same product: Portobox 400 serie 10 radio's in flightcase"],
  "/portobox-600-serie-lte--10-radios-in-flightcase": ["/huren/portobox-600-serie-lte-10-radio-s-in-flightcase", "high", "Same product: Portobox 600 serie LTE 10 radio's in flightcase"],
  "/verkeershesjes": ["/huren/verkeershesje", "high", "Same product: Verkeershesjes -> Verkeershesje"],
  "/headset-met-microfoon-tbv-300-serie-en-400-serie": ["/huren/headset-met-microfoon", "high", "Same product: C-oortelefoon met microfoon for 400 serie (new text matches old meta description)"],
  "/oortelefoon-met-luchtslang-35-mm-jack": ["/huren/oortelefoon-3-5-mm-jack", "high", "Eartube oortelefoon 3,5 mm jack for spreeksleutels = new 'Oortelefoon 3,5 mm jack, geschikt voor alle spreeksleutels'"],
  "/lte-portofoon--3g4g--serie-600": ["/huren/portobox-600-serie-lte-10-radio-s-in-flightcase", "medium", "Single LTE portofoon 600 serie; only offered as part of the Portobox 600 set now"],
  "/oortelefoon-met-microfoon-tbv-600-serie": ["/huren", "low", "'Headset t.b.v. 600 Serie'; no reliable product match (new headset is for the 400 serie) -> rental overview (review: unmatched products -> /huren)"],
  "/headset-35-mm-jack": ["/huren", "low", "'Headset 3,5 mm jack t.b.v. Spreeksleutel'; no reliable product match -> rental overview (review: unmatched products -> /huren)"],
  "/luchtslang-met-microfoon-tbv-600-serie": ["/huren", "none", "No air-tube mic for 600 serie on new site; parent = rental overview"],
  "/hoofdtelefoon-tbv-landelijk-bereik-portofoons": ["/huren", "none", "No hoofdtelefoon on new site; parent = rental overview"],
  "/basisstation-digitaal": ["/huren", "none", "Basisstation no longer offered; parent = rental overview"],
  "/uhf-repeater--steunzender": ["/huren", "none", "UHF repeater no longer offered; parent = rental overview"],
  "/uhf-repeater": ["/huren", "none", "UHF repeater no longer offered; parent = rental overview"],
  "/staaflantaarn-met-oranje-kegel": ["/huren", "none", "Staaflantaarn no longer offered (was in Verkeersregelaars); parent = rental overview"],
  "/voorwaarden": ["/", "none", "No terms page on new site -> homepage (review decision)"],
  "/veiligwinkelen": ["/", "none", "Webshop 'veilig winkelen' page has no equivalent (no online checkout anymore); proposed homepage"],
  "/home/safeshop": ["/", "none", "Legacy route; old site 302s to /veiligwinkelen"],
  "/bezorgopties": ["/", "none", "Levering/delivery info; no equivalent -> homepage (review decision)"],
  "/home/delivery": ["/", "none", "Legacy route; old site 302s to /bezorgopties -> homepage"],
  "/kennisbank": ["/", "none", "Knowledge base index; no kennisbank on new site -> homepage (review decision)"],
  "/kennisbank/alles-over-portofoons": ["/", "low", "Kennisbank article without a real counterpart -> homepage (review: low/none info pages -> /)"],
  "/kennisbank/alles-over-portobox": ["/", "low", "Kennisbank article without a real counterpart -> homepage (review: low/none info pages -> /)"],
  "/kennisbank/icom": ["/", "low", "Kennisbank article without a real counterpart -> homepage (review: low/none info pages -> /)"],
  "/kennisbank/alles-over-verkeershesjes": ["/", "low", "Kennisbank article without a real counterpart -> homepage (review: low/none info pages -> /)"],
  "/kennisbank/bloemencorso": ["/", "low", "Kennisbank article without a real counterpart -> homepage (review: low/none info pages -> /)"],
  "/kennisbank/iso-9001": ["/", "none", "ISO certification article; no equivalent -> homepage (review decision)"],
  "/kennisbank/iso-14001": ["/", "none", "ISO certification article; no equivalent -> homepage (review decision)"],
  "/kennisbank/iso-27001": ["/", "none", "ISO certification article; no equivalent -> homepage (review decision)"],
  "/shoppingcart/shopcart": ["/mijn-aanvraag", "medium", "CART: webshop cart -> inquiry list (Mijn aanvraag)"],
  "/account/login": ["/", "none", "ACCOUNT: no login on new site -> homepage"],
};
const emptyCats = ["/straalverbindingen", "/video-kabels", "/splitters--converters", "/wifi-netwerken", "/audio-converters--reportage-sets", "/audio-kabels", "/100-volts-systemen--versterkers", "/microfoons", "/netwerk-kabels", "/400-volt-kabels-en-verdelers", "/63-ampere-400-volt", "/32-ampere-400-volt", "/16-ampere-400-volt", "/16-ampere-220-volt"];
for (const p of emptyCats) M[p] = ["/huren", "none", "Non-portofoon rental category (AV/power/network) not on new site; parent = rental overview"];

const mapRows = [["old_path", "old_query", "new_path", "match_confidence", "reason"]];
const missing = [];
for (const r of pages) {
  const m = M[r.path];
  if (!m) { missing.push(r.path); continue; }
  mapRows.push([r.path, r.query, ...m]);
}
writeFileSync(`${outDir}/mapping.csv`, csv(mapRows));
console.log(`old-urls: ${oldRows.length - 1}, mapped: ${mapRows.length - 1}, unmapped:`, missing);
