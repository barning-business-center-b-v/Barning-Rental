// Crawl the old Rentpro site: sitemap + recursive internal links, ~2 req/s.
import { writeFileSync } from "node:fs";

const HOST = "www.barningrental.nl";
const ORIGIN = `https://${HOST}`;
const UA = "Mozilla/5.0 (compatible; BarningRedirectAudit/1.0)";
const OUT = process.argv[2];
const MAX = 2000;

const robotsTxt = await (await fetch(`${ORIGIN}/robots.txt`, { headers: { "user-agent": UA } })).text();
const disallow = robotsTxt.split(/\r?\n/).filter((l) => /^disallow:/i.test(l)).map((l) => l.split(":")[1].trim()).filter(Boolean);
const allowed = (p) => !disallow.some((d) => p.startsWith(d));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function get(url) {
  const wait = 500 - (Date.now() - last);
  if (wait > 0) await sleep(wait);
  last = Date.now();
  try {
    return await fetch(url, { redirect: "manual", headers: { "user-agent": UA } });
  } catch (e) {
    return { status: 0, headers: new Map(), text: async () => String(e) };
  }
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const TRACKING = /^(utm_|gclid|fbclid|msclkid|_ga|mc_)/i;
function normalize(raw, base) {
  let u;
  try { u = new URL(raw, base); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  if (u.hostname.replace(/^www\./, "") !== HOST.replace(/^www\./, "")) return null;
  u.protocol = "https:"; u.hostname = HOST; u.hash = "";
  for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
  u.searchParams.sort();
  let p = u.pathname.replace(/\/+$/, "") || "/";
  return { url: `${ORIGIN}${p}${u.search}`, path: p, query: u.search.slice(1) };
}
const ASSET = /\.(jpe?g|png|gif|webp|svg|ico|css|js|pdf|zip|woff2?|ttf|eot|mp4|xml|txt)$/i;

const seen = new Map(); // key (lowercased url) -> record
const queue = [];
function enqueue(raw, base, source) {
  const n = normalize(raw, base);
  if (!n) return;
  const key = n.url.toLowerCase();
  const rec = seen.get(key);
  if (rec) { rec.sources.add(source); rec.variants.add(n.url); return; }
  seen.set(key, { ...n, sources: new Set([source]), variants: new Set([n.url]) });
  queue.push(key);
}

// Seeds: sitemap(s), homepage, language variants
async function readSitemap(url) {
  const res = await get(url);
  if (res.status !== 200) return;
  const xml = await res.text();
  for (const m of xml.matchAll(/<sitemap>\s*<loc>([^<]+)<\/loc>/g)) await readSitemap(decode(m[1]));
  for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)) enqueue(decode(m[1]), ORIGIN, "sitemap");
}
await readSitemap(`${ORIGIN}/sitemap.xml`);
enqueue("/", ORIGIN, "crawl");
for (const p of ["/nl", "/en", "/de", "/fr", "/?lang=en", "/?lang=nl", "/?culture=en-GB"]) enqueue(p, ORIGIN, "lang-probe");

while (queue.length && seen.size < MAX) {
  const key = queue.shift();
  const rec = seen.get(key);
  if (ASSET.test(rec.path)) { rec.skipped = "asset"; continue; }
  if (!allowed(rec.path)) { rec.skipped = "robots"; continue; }

  // Follow redirects manually, recording the chain
  let cur = rec.url, res, hops = [];
  for (let i = 0; i < 10; i++) {
    res = await get(cur);
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      hops.push(res.status);
      cur = new URL(res.headers.get("location"), cur).href;
    } else break;
  }
  rec.status = hops[0] ?? res.status;
  rec.final_status = res.status;
  rec.final_url = hops.length ? cur : "";
  const ct = res.headers.get?.("content-type") ?? "";
  if (!ct.includes("html")) { rec.content_type = ct; continue; }
  const html = await res.text();
  rec.title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  rec.h1 = decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");
  rec.canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0].match(/href=["']([^"']+)/i)?.[1] ?? "";
  rec.hreflang = [...html.matchAll(/<link[^>]+hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)/gi)].map((m) => `${m[1]}=${m[2]}`).join(" ");
  rec.og_type = html.match(/property=["']og:type["'][^>]*content=["']([^"']+)/i)?.[1] ?? "";
  rec.body_class = html.match(/<body[^>]*class=["']([^"']+)/i)?.[1] ?? "";
  rec.html_len = html.length;
  // Same-host links only; crawl from the final URL
  const base = hops.length ? cur : rec.url;
  if (new URL(base).hostname === HOST)
    for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#][^"']*)["']/gi)) enqueue(decode(m[1]), base, "crawl");
  process.stderr.write(`${seen.size} seen, ${queue.length} queued: ${rec.status} ${rec.url}\n`);
}

const out = [...seen.values()].map((r) => ({ ...r, sources: [...r.sources].join("|"), variants: [...r.variants].join("|") }));
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(`done: ${out.length} urls`);
