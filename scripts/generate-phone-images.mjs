/**
 * Generates an original SVG artwork card for every catalog phone that has no
 * real photo, so every model shows an image. Artwork is drawn by this script
 * (gradient + phone silhouette + model name) — no competitor/shop photos.
 * Run: bun run images:generate   (after adding models)
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/images/phones');
mkdirSync(outDir, { recursive: true });

// Collect id/brand/model from every data file (seed objects + JSON entries).
const phones = new Map();
const dataDir = join(root, 'src/data');
for (const file of readdirSync(dataDir)) {
  if (!file.endsWith('.ts')) continue;
  const text = readFileSync(join(dataDir, file), 'utf8');
  const re = /"?id"?:\s*['"]([a-z0-9][a-z0-9-]{2,})['"]\s*,\s*(?:"?slug"?:\s*['"][^'"]*['"]\s*,\s*)?"?brand"?:\s*['"]([^'"]+)['"]\s*,\s*"?model"?:\s*['"]([^'"]+)['"]/g;
  for (const m of text.matchAll(re)) phones.set(m[1], { brand: m[2], model: m[3] });
  // One-line JSON entries (any key order)
  for (const line of text.split('\n')) {
    const id = line.match(/"id":\s*"([a-z0-9][a-z0-9-]{2,})"/)?.[1];
    const brand = line.match(/"brand":\s*"([^"]+)"/)?.[1];
    const model = line.match(/"model":\s*"([^"]+)"/)?.[1];
    if (id && brand && model) phones.set(id, { brand, model });
  }
}
// Models with real photos keep them; still generate a card as gallery fallback.
const PALETTES = [
  ['#1d4ed8', '#0ea5e9'], ['#7c3aed', '#db2777'], ['#059669', '#84cc16'],
  ['#ea580c', '#f59e0b'], ['#0f766e', '#2dd4bf'], ['#be123c', '#fb7185'],
  ['#334155', '#64748b'], ['#a21caf', '#6366f1'], ['#b45309', '#facc15'],
  ['#0369a1', '#22d3ee'],
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

let count = 0;
for (const [id, { brand, model }] of phones) {
  const [c1, c2] = PALETTES[hash(id) % PALETTES.length];
  const name = esc(model.length > 26 ? model.slice(0, 25) + '…' : model);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>
<rect width="800" height="800" fill="url(#g)"/>
<circle cx="660" cy="120" r="190" fill="#ffffff" opacity=".12"/>
<circle cx="90" cy="700" r="150" fill="#000000" opacity=".12"/>
<g transform="rotate(-8 400 400)">
<rect x="285" y="120" width="230" height="480" rx="34" fill="#111827"/>
<rect x="297" y="132" width="206" height="456" rx="26" fill="url(#g)"/>
<rect x="297" y="132" width="206" height="456" rx="26" fill="url(#s)"/>
<circle cx="400" cy="162" r="9" fill="#111827"/>
<rect x="360" y="540" width="80" height="7" rx="3.5" fill="#ffffff" opacity=".7"/>
</g>
<text x="400" y="672" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="700" fill="#ffffff" opacity=".85">${esc(brand.toUpperCase())}</text>
<text x="400" y="720" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="40" font-weight="800" fill="#ffffff">${name}</text>
<text x="400" y="758" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="22" fill="#ffffff" opacity=".8">PhoneDam BD</text>
</svg>`;
  writeFileSync(join(outDir, `${id}.svg`), svg);
  count++;
}
console.log(`Generated ${count} phone artwork cards in public/images/phones/`);
