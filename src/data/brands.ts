export type BrandOrigin = 'bangladeshi' | 'global';

export interface BrandDirectoryEntry {
  name: SupportedBrand;
  origin: BrandOrigin;
}

export const SUPPORTED_BRANDS = [
  'Samsung',
  'Apple',
  'Xiaomi',
  'Redmi',
  'POCO',
  'Realme',
  'Vivo',
  'OPPO',
  'OnePlus',
  'Tecno',
  'Infinix',
  'Motorola',
  'Google Pixel',
  'Honor',
  'Huawei',
  'Nokia',
  'Walton',
  'Symphony',
  'itel',
  'Helio',
  'Maximus',
  'Benco',
  'Nothing',
  'iQOO',
  'Asus',
  'Sony',
  'ZTE',
  'Lenovo',
  'Lava',
  'LG',
  'Other',
] as const;

export type SupportedBrand = (typeof SUPPORTED_BRANDS)[number];

export const BANGLADESHI_BRANDS: ReadonlySet<string> = new Set([
  'Walton',
  'Symphony',
  'Helio',
  'Maximus',
]);

export const BRAND_DIRECTORY: BrandDirectoryEntry[] = SUPPORTED_BRANDS.map((name) => ({
  name,
  origin: BANGLADESHI_BRANDS.has(name) ? 'bangladeshi' : 'global',
}));

export function getBrandOrigin(brand: string): BrandOrigin {
  return BANGLADESHI_BRANDS.has(brand) ? 'bangladeshi' : 'global';
}

const BRAND_ALIASES: Record<string, SupportedBrand> = {
  samsung: 'Samsung',
  apple: 'Apple',
  iphone: 'Apple',
  xiaomi: 'Xiaomi',
  redmi: 'Redmi',
  poco: 'POCO',
  pocophone: 'POCO',
  realme: 'Realme',
  vivo: 'Vivo',
  oppo: 'OPPO',
  oneplus: 'OnePlus',
  tecno: 'Tecno',
  infinix: 'Infinix',
  motorola: 'Motorola',
  moto: 'Motorola',
  'google pixel': 'Google Pixel',
  google: 'Google Pixel',
  pixel: 'Google Pixel',
  honor: 'Honor',
  huawei: 'Huawei',
  nokia: 'Nokia',
  hmd: 'Nokia',
  walton: 'Walton',
  'walton primo': 'Walton',
  symphony: 'Symphony',
  itel: 'itel',
  helio: 'Helio',
  maximus: 'Maximus',
  benco: 'Benco',
  nothing: 'Nothing',
  cmf: 'Nothing',
  iqoo: 'iQOO',
  asus: 'Asus',
  rog: 'Asus',
  sony: 'Sony',
  xperia: 'Sony',
  zte: 'ZTE',
  nubia: 'ZTE',
  redmagic: 'ZTE',
  lenovo: 'Lenovo',
  lava: 'Lava',
  lg: 'LG',
  other: 'Other',
};

export function normalizeBrandName(rawBrand: string): string {
  const trimmed = rawBrand.trim();
  if (!trimmed) return 'Other';
  const alias = BRAND_ALIASES[trimmed.toLowerCase()];
  if (alias) return alias;
  // Preserve recognized custom brand names cleanly in title case if not an empty/placeholder string
  return trimmed;
}
