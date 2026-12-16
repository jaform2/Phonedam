/**
 * Regenerates public/sitemap.xml from the catalog data files.
 * Run after adding/removing models: bun run sitemap:generate
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://jaform2.github.io/Phonedam';
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const phones = new Map();
for (const file of readdirSync(join(root, 'src/data'))) {
  if (!file.endsWith('.ts')) continue;
  const text = readFileSync(join(root, 'src/data', file), 'utf8');
  const re = /"?id"?:\s*['"]([a-z0-9][a-z0-9-]{2,})['"]\s*,\s*(?:"?slug"?:\s*['"][^'"]*['"]\s*,\s*)?"?brand"?:\s*['"]([^'"]+)['"]\s*,\s*"?model"?:\s*['"]([^'"]+)['"]/g;
  for (const m of text.matchAll(re)) phones.set(m[1], m[2]);
  for (const line of text.split('\n')) {
    const id = line.match(/"id":\s*"([a-z0-9][a-z0-9-]{2,})"/)?.[1];
    const brand = line.match(/"brand":\s*"([^"]+)"/)?.[1];
    if (id && brand && line.includes('"model":')) phones.set(id, brand);
  }
}

const urls = ['', '/phones', '/compare', '/reviews', '/news', '/guides'];
const brands = [...new Set(phones.values())].sort();
for (const b of brands) urls.push(`/brand/${slugify(b)}-mobile-price-in-bangladesh`);
for (const id of [...phones.keys()].sort()) urls.push(`/phone/${id}-price-in-bangladesh`);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u || '/'}</loc><changefreq>weekly</changefreq></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'public/sitemap.xml'), xml);
console.log(`sitemap.xml: ${urls.length} URLs (${phones.size} phones, ${brands.length} brands)`);
