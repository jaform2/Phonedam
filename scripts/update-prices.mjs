/**
 * Price update tool for PhoneDam BD.
 *
 * Apply new prices (JSON or CSV) into public/prices.json:
 *   bun run prices:update -- updates.json
 *   bun run prices:update -- updates.csv
 * JSON: [{"id":"samsung-galaxy-a56-5g","officialBDT":59999,"unofficialBDT":43900,
 *         "sourceName":"Shop","sourceUrl":"https://…"}]
 * CSV header: id,officialBDT,unofficialBDT,sourceName,sourceUrl
 *
 * The previous price is stored automatically, so the site shows the
 * rise/fall and the verification date. Then commit + push to deploy.
 *
 * Check staleness (prices not verified in 30+ days):
 *   bun run prices:check
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pricesPath = join(root, 'public/prices.json');
const today = new Date().toISOString().slice(0, 10);
const file = JSON.parse(readFileSync(pricesPath, 'utf8'));
file.prices = file.prices ?? {};

const arg = process.argv[2];
if (!arg || arg === '--check') {
  const stale = Object.entries(file.prices).filter(([, p]) => {
    if (!p.lastVerified) return true;
    return (Date.now() - Date.parse(p.lastVerified)) / 86400000 > 30;
  });
  console.log(`prices.json updatedAt=${file.updatedAt} overrides=${Object.keys(file.prices).length} stale(>30d)=${stale.length}`);
  for (const [id, p] of stale) console.log(`  STALE ${id} lastVerified=${p.lastVerified ?? 'never'}`);
  console.log('Catalog baseline prices carry their own verified dates in src/data/*.ts — re-check the oldest first. See PRICE-UPDATE.md.');
  process.exit(0);
}

const raw = readFileSync(arg, 'utf8').trim();
let rows;
if (raw.startsWith('[')) {
  rows = JSON.parse(raw);
} else {
  const [header, ...lines] = raw.split(/\r?\n/).filter(Boolean);
  const cols = header.split(',').map((c) => c.trim());
  rows = lines.map((line) => {
    const vals = line.split(',').map((v) => v.trim());
    return Object.fromEntries(cols.map((c, i) => [c, vals[i]]));
  });
}

let changed = 0;
for (const row of rows) {
  if (!row.id) continue;
  const prev = file.prices[row.id] ?? {};
  const next = { ...prev };
  for (const [key, prevKey] of [['officialBDT', 'previousOfficialBDT'], ['unofficialBDT', 'previousUnofficialBDT']]) {
    if (row[key] !== undefined && row[key] !== '' && row[key] !== null) {
      const value = Number(row[key]);
      if (Number.isFinite(value) && value > 0 && value !== prev[key]) {
        if (prev[key]) next[prevKey] = prev[key];
        next[key] = value;
        changed++;
        console.log(`${row.id} ${key}: ${prev[key] ?? '—'} -> ${value}`);
      }
    }
  }
  if (row.ram) next.ram = row.ram;
  if (row.storage) next.storage = row.storage;
  if (row.sourceName) next.sourceName = row.sourceName;
  if (row.sourceUrl) next.sourceUrl = row.sourceUrl;
  next.lastVerified = row.lastVerified || today;
  file.prices[row.id] = next;
}
file.updatedAt = today;
writeFileSync(pricesPath, JSON.stringify(file, null, 2) + '\n');
console.log(`Done. ${changed} price change(s) written to public/prices.json. Commit and push to deploy.`);
