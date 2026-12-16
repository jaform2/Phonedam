import { Phone, PriceRecord } from '../types/phone';

/**
 * Live price-update layer.
 *
 * Prices in the bundled catalog are the baseline. `public/prices.json` is
 * fetched at runtime (no-store), so editing that one file and redeploying —
 * or editing a phone in the admin dashboard (Firestore, which still wins) —
 * updates prices site-wide without touching catalog code. When a price
 * changes, the old price is kept as `previousPriceBDT` so the UI shows the
 * rise/fall, together with the verification date and source.
 *
 * prices.json shape:
 * {
 *   "updatedAt": "2026-12-16",
 *   "prices": {
 *     "samsung-galaxy-a56-5g": {
 *       "officialBDT": 59999, "unofficialBDT": 43900,
 *       "ram": "8GB", "storage": "256GB",          // optional variant match
 *       "lastVerified": "2026-12-16",
 *       "sourceName": "Shop name", "sourceUrl": "https://…"
 *     }
 *   }
 * }
 */
export interface PriceOverride {
  officialBDT?: number | null;
  unofficialBDT?: number | null;
  previousOfficialBDT?: number | null;
  previousUnofficialBDT?: number | null;
  ram?: string;
  storage?: string;
  lastVerified?: string;
  sourceName?: string;
  sourceUrl?: string;
}

export interface PriceOverrideFile {
  updatedAt?: string;
  prices?: Record<string, PriceOverride>;
}

export async function loadPriceOverrides(): Promise<Record<string, PriceOverride>> {
  try {
    const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
    const res = await fetch(`${base}prices.json`, { cache: 'no-store' });
    if (!res.ok) return {};
    const data = (await res.json()) as PriceOverrideFile;
    return data.prices ?? {};
  } catch {
    return {};
  }
}

function applyToRecord(
  record: PriceRecord,
  next: number | null | undefined,
  previous: number | null | undefined,
  o: PriceOverride,
): PriceRecord {
  if (next === undefined) return record;
  const changed = next !== record.currentPriceBDT;
  return {
    ...record,
    previousPriceBDT: previous !== undefined ? previous : changed ? record.currentPriceBDT : record.previousPriceBDT,
    currentPriceBDT: next,
    status: next ? 'Available' : record.status,
    verificationState: next ? 'verified' : record.verificationState,
    lastVerifiedDate: o.lastVerified ?? record.lastVerifiedDate,
    sourceName: o.sourceName ?? record.sourceName,
    sourceUrl: o.sourceUrl ?? record.sourceUrl,
  };
}

export function applyPriceOverrides(
  phones: Phone[],
  overrides: Record<string, PriceOverride>,
): Phone[] {
  if (Object.keys(overrides).length === 0) return phones;
  return phones.map((phone) => {
    const o = overrides[phone.id];
    if (!o) return phone;
    const variants = phone.variants.map((v) => {
      const matches =
        (!o.ram || v.ram === o.ram) && (!o.storage || v.storage === o.storage);
      if (!matches) return v;
      return {
        ...v,
        official: applyToRecord(v.official, o.officialBDT, o.previousOfficialBDT, o),
        unofficial: applyToRecord(v.unofficial, o.unofficialBDT, o.previousUnofficialBDT, o),
      };
    });
    const known = variants
      .flatMap((v) => [v.official.currentPriceBDT, v.unofficial.currentPriceBDT])
      .filter((p): p is number => p !== null && p > 0);
    return {
      ...phone,
      variants,
      basePriceBDT: known.length ? Math.min(...known) : phone.basePriceBDT,
    };
  });
}
