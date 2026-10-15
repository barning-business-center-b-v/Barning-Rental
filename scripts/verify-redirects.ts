// Verify the Rentpro redirects against a running production build.
// Usage: npm run build && npm run start, then: node scripts/verify-redirects.ts [baseUrl]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseCsv } from "./redirects/csv.mjs";

const BASE = process.argv[2] ?? "http://localhost:3000";
const ROOT = join(import.meta.dirname, "..");

type Row = Record<string, string>;
type Failure = { url: string; expected: string; got: string };

const oldUrls: Row[] = parseCsv(readFileSync(join(ROOT, "docs/redirects/old-urls.csv"), "utf8"));
const mapping = new Map<string, Row>(
  parseCsv(readFileSync(join(ROOT, "docs/redirects/mapping.csv"), "utf8")).map((m: Row) => [`${m.old_path}?${m.old_query}`, m]),
);

async function hop(path: string) {
  const res = await fetch(new URL(path, BASE), { redirect: "manual" });
  const location = res.headers.get("location");
  const next = location ? new URL(location, BASE) : null;
  return { status: res.status, next: next ? next.pathname + next.search : null };
}

// Follow redirects and return every status plus the final path.
async function follow(path: string, max = 5) {
  const statuses: number[] = [];
  let cur = path;
  for (let i = 0; i < max; i++) {
    const r = await hop(cur);
    statuses.push(r.status);
    if (!r.next) break;
    cur = r.next;
  }
  return { statuses, final: cur };
}

const failures: Failure[] = [];
const fail = (url: string, expected: string, got: string) => failures.push({ url, expected, got });
let redirected = 0, unchanged = 0, unmapped = 0;

// 1. Every old URL: single 301 hop to the mapped path, which answers 200.
for (const row of oldUrls) {
  const path = row.path + (row.query ? `?${row.query}` : "");
  const m = mapping.get(`${row.path}?${row.query}`);
  if (!m) { unmapped++; fail(path, "a row in mapping.csv", "unmapped"); continue; }

  const first = await hop(path);
  if (m.new_path === m.old_path) {
    unchanged++;
    if (first.status !== 200) fail(path, "200 (live page, no redirect)", `${first.status} -> ${first.next}`);
    continue;
  }
  redirected++;
  if (first.status !== 301) { fail(path, `301 -> ${m.new_path}`, `${first.status} -> ${first.next}`); continue; }
  if (first.next !== m.new_path) { fail(path, `301 -> ${m.new_path}`, `301 -> ${first.next}`); continue; }
  const second = await hop(first.next);
  if (second.status !== 200) fail(path, `${m.new_path} answers 200 (single hop)`, `${m.new_path} answers ${second.status}${second.next ? ` -> ${second.next}` : ""}`);
}

// 2. Case and trailing-slash variants reach the same destination.
for (const m of mapping.values()) {
  // Live pages themselves are case-sensitive in Next.js, so only check redirected paths.
  if (m.old_path === m.new_path || m.old_query) continue;
  const upper = m.old_path.toUpperCase();
  const u = await follow(upper);
  if (u.final !== m.new_path || u.statuses.at(-1) !== 200 || u.statuses.length > 2)
    fail(upper, `${m.new_path} in <=1 hop`, `${u.final} via ${u.statuses.join(" > ")}`);
  const slash = `${m.old_path}/`;
  const s = await follow(slash);
  // Next.js strips the slash first (308), then our 301 applies.
  if (s.final !== m.new_path || s.statuses.at(-1) !== 200 || s.statuses.length > 3)
    fail(slash, `${m.new_path} in <=2 hops`, `${s.final} via ${s.statuses.join(" > ")}`);
}

// 3. Section catch-alls for old URLs the crawl did not find.
const catchAlls: [string, string][] = [
  ["/kennisbank/onbekend-artikel", "/"],
  ["/shoppingcart/checkout", "/mijn-aanvraag"],
  ["/account/register", "/"],
  ["/customer/orders", "/"],
];
for (const [path, expected] of catchAlls) {
  const r = await hop(path);
  if (r.status !== 301 || r.next !== expected) fail(path, `301 -> ${expected}`, `${r.status} -> ${r.next}`);
}

// 4. No redirect shadows a live page or asset.
const live = [...new Set([...mapping.values()].map((m) => m.new_path)), "/keuzehulp", "/maatwerk", "/veelgestelde-vragen", "/barning_office.jpg"];
for (const path of live) {
  const r = await hop(path);
  if (r.status !== 200) fail(path, "200 (live, not redirected)", `${r.status}${r.next ? ` -> ${r.next}` : ""}`);
}

console.log(`Old URLs: ${oldUrls.length} | redirected: ${redirected} | live as-is: ${unchanged} | unmapped: ${unmapped} | failures: ${failures.length}`);
if (failures.length) {
  console.table(failures);
  process.exit(1);
}
console.log("All redirect checks passed.");
