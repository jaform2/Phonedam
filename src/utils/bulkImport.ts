import { normalizeBrandName } from '../data/brands';
import { getPhoneMedia } from '../data/phoneMedia';
import {
  AvailabilityStatus,
  BulkImportResult,
  LocalizedText,
  NetworkType,
  Phone,
  PhoneColor,
  PhoneEra,
  PhoneVariant,
  PriceRecord,
  PriceVerificationState,
  SpecVerificationState,
} from '../types/phone';

export interface FlatVariantImportRow {
  id: string;
  brand: string;
  model: string;
  category?: 'Flagship' | 'Midrange' | 'Budget' | 'Gaming';
  releaseYear?: number | string;
  era?: PhoneEra;
  specVerificationState?: SpecVerificationState;
  networkType?: NetworkType;
  modelNumber: string;
  ram: string;
  storage: string;
  colorId: string;
  colorNameEn: string;
  colorNameBn?: string;
  colorHex?: string;
  imageUrl?: string;
  officialCurrentPriceBDT?: number | string | null;
  officialPreviousPriceBDT?: number | string | null;
  officialLaunchPriceBDT?: number | string | null;
  officialStatus?: AvailabilityStatus;
  officialVerificationState?: PriceVerificationState;
  officialWarrantyEn?: string;
  officialWarrantyBn?: string;
  officialLastVerifiedDate?: string | null;
  officialSourceName?: string;
  officialSourceUrl?: string;
  unofficialCurrentPriceBDT?: number | string | null;
  unofficialPreviousPriceBDT?: number | string | null;
  unofficialLaunchPriceBDT?: number | string | null;
  unofficialStatus?: AvailabilityStatus;
  unofficialVerificationState?: PriceVerificationState;
  unofficialWarrantyEn?: string;
  unofficialWarrantyBn?: string;
  unofficialLastVerifiedDate?: string | null;
  unofficialSourceName?: string;
  unofficialSourceUrl?: string;
  display?: string;
  chipset?: string;
  camera?: string;
  battery?: string;
  os?: string;
  resolution?: string;
  refreshRate?: string;
  charging?: string;
  weight?: string;
  dimensions?: string;
}

const VALID_STATUSES: AvailabilityStatus[] = ['Available', 'Out of stock', 'Discontinued'];
const VALID_VERIFICATION_STATES: PriceVerificationState[] = [
  'verified',
  'unverified',
  'sample_demo',
];
const VALID_ERAS: PhoneEra[] = ['New Release', 'Current', 'Classic / Old', 'Discontinued'];

const NOT_VERIFIED_TEXT: LocalizedText = {
  en: 'Not verified',
  bn: 'যাচাইকৃত নয়',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseNullablePrice(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(String(val).replace(/,/g, '').trim());
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

function parseOptionalYear(val: unknown): number | undefined {
  if (val === null || val === undefined || val === '') return undefined;
  const num = Number(String(val).trim());
  if (!Number.isInteger(num) || num < 1995 || num > 2035) return undefined;
  return num;
}

function parseStatus(val: unknown): AvailabilityStatus {
  const s = String(val ?? '').trim();
  const match = VALID_STATUSES.find((item) => item.toLowerCase() === s.toLowerCase());
  return match ?? 'Available';
}

function parseEra(
  val: unknown,
  releaseYear: number | undefined,
  status: AvailabilityStatus
): PhoneEra {
  const s = String(val ?? '').trim().toLowerCase();
  const matched = VALID_ERAS.find((item) => item.toLowerCase() === s);
  if (matched) return matched;
  if (status === 'Discontinued') return 'Discontinued';
  if (releaseYear && releaseYear >= 2025) return 'New Release';
  if (releaseYear && releaseYear <= 2021) return 'Classic / Old';
  return 'Current';
}

function parseVerification(
  val: unknown,
  hasPrice: boolean
): PriceVerificationState {
  const s = String(val ?? '').trim().toLowerCase();
  const match = VALID_VERIFICATION_STATES.find((item) => item === s);
  if (match) {
    if (!hasPrice) return 'unverified';
    return match;
  }
  return hasPrice ? 'sample_demo' : 'unverified';
}

function parseSpecVerification(
  val: unknown,
  hasCoreSpecs: boolean
): SpecVerificationState {
  const s = String(val ?? '').trim().toLowerCase();
  if (s === 'verified_reference' || s === 'verified') return 'verified_reference';
  if (s === 'sample_demo') return 'sample_demo';
  if (s === 'unverified') return 'unverified';
  return hasCoreSpecs ? 'sample_demo' : 'unverified';
}

function parseCategory(val: unknown): Phone['category'] {
  const s = String(val ?? '').trim().toLowerCase();
  if (s === 'flagship') return 'Flagship';
  if (s === 'gaming') return 'Gaming';
  if (s === 'budget') return 'Budget';
  return 'Midrange';
}

function parseNetwork(val: unknown): NetworkType {
  return String(val ?? '').trim().toUpperCase() === '4G' ? '4G' : '5G';
}

export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && !inQuotes && current.length === 0) {
      inQuotes = true;
    } else if (ch === '"' && inQuotes) {
      if (line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = false;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCsvText(csvText: string): Record<string, string>[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] ?? '';
    });
    rows.push(row);
  }
  return rows;
}

function buildPriceRecord(
  row: Record<string, unknown>,
  prefix: 'official' | 'unofficial'
): PriceRecord {
  const currentPriceBDT = parseNullablePrice(row[`${prefix}CurrentPriceBDT`]);
  const previousPriceBDT = parseNullablePrice(row[`${prefix}PreviousPriceBDT`]);
  const launchPriceBDT = parseNullablePrice(row[`${prefix}LaunchPriceBDT`]);
  const status = parseStatus(row[`${prefix}Status`]);
  const verificationState = parseVerification(
    row[`${prefix}VerificationState`],
    currentPriceBDT !== null
  );

  const warrantyEn =
    String(row[`${prefix}WarrantyEn`] ?? '').trim() ||
    (verificationState === 'unverified'
      ? 'Not verified'
      : prefix === 'official'
        ? 'Official Brand Warranty (BD)'
        : 'Store / Seller Warranty');
  const warrantyBn =
    String(row[`${prefix}WarrantyBn`] ?? '').trim() ||
    (verificationState === 'unverified'
      ? 'যাচাইকৃত নয়'
      : prefix === 'official'
        ? 'অফিশিয়াল ব্র্যান্ড ওয়ারেন্টি'
        : 'দোকান / সেলার ওয়ারেন্টি');

  const rawDate = String(row[`${prefix}LastVerifiedDate`] ?? '').trim();
  const lastVerifiedDate =
    verificationState === 'unverified' || !rawDate ? null : rawDate;

  const sourceName =
    String(row[`${prefix}SourceName`] ?? '').trim() ||
    (verificationState === 'unverified' ? 'Unverified' : 'Bulk Import');
  const sourceUrl = String(row[`${prefix}SourceUrl`] ?? '').trim();

  return {
    currentPriceBDT: verificationState === 'unverified' ? null : currentPriceBDT,
    previousPriceBDT,
    launchPriceBDT,
    status,
    verificationState,
    warrantyType: { en: warrantyEn, bn: warrantyBn },
    lastVerifiedDate,
    sourceName,
    sourceUrl,
  };
}

function buildPhoneFromGroup(
  phoneId: string,
  rows: Record<string, unknown>[],
  seenVariantKeys: Set<string>,
  duplicateIds: string[]
): { phone: Phone; duplicateVariantCount: number } {
  const first = rows[0];
  const brand = normalizeBrandName(String(first.brand ?? 'Other'));
  const model = String(first.model ?? phoneId).trim();
  const category = parseCategory(first.category);
  const networkType = parseNetwork(first.networkType);
  const releaseYear = parseOptionalYear(first.releaseYear);
  const media = getPhoneMedia(phoneId);

  const colorMap = new Map<string, PhoneColor>();
  for (const existingColor of media.colors) {
    colorMap.set(existingColor.id, existingColor);
  }

  let duplicateVariantCount = 0;
  const variants: PhoneVariant[] = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ram = String(row.ram ?? '').trim() || 'Not verified';
    const storage = String(row.storage ?? '').trim() || 'Not verified';
    const colorNameEn = String(row.colorNameEn ?? 'Standard').trim();
    const colorNameBn = String(row.colorNameBn ?? colorNameEn).trim();
    const colorId = slugify(String(row.colorId ?? colorNameEn)) || 'standard';
    const colorHex = String(row.colorHex ?? '#334155').trim() || '#334155';
    const modelNumber =
      String(row.modelNumber ?? '').trim() || 'Not verified';
    const imageUrl = String(row.imageUrl ?? '').trim();

    const variantId = `${phoneId}-${slugify(ram)}-${slugify(storage)}-${colorId}`;
    if (seenVariantKeys.has(variantId)) {
      duplicateVariantCount += 1;
      duplicateIds.push(variantId);
      continue;
    }
    seenVariantKeys.add(variantId);

    if (!colorMap.has(colorId) && imageUrl) {
      colorMap.set(colorId, {
        id: colorId,
        name: { en: colorNameEn, bn: colorNameBn },
        hex: colorHex,
        image: imageUrl,
      });
    }

    const official = buildPriceRecord(row, 'official');
    const unofficial = buildPriceRecord(row, 'unofficial');

    variants.push({
      id: variantId,
      ram,
      storage,
      colorId,
      colorName: { en: colorNameEn, bn: colorNameBn },
      modelNumber,
      official,
      unofficial,
    });
  }

  const colors = Array.from(colorMap.values()).filter((c) => Boolean(c.image));
  const gallery = [...media.gallery];
  const primaryImage = colors[0]?.image ?? gallery[0]?.image ?? '';

  const allPrices = variants
    .flatMap((v) => [
      v.official.verificationState !== 'unverified' ? v.official.currentPriceBDT : null,
      v.unofficial.verificationState !== 'unverified' ? v.unofficial.currentPriceBDT : null,
    ])
    .filter((p): p is number => p !== null && p > 0);
  const basePriceBDT = allPrices.length > 0 ? Math.min(...allPrices) : null;

  // Strictly avoid inventing hardware specs when fields are omitted
  const displayRaw = String(first.display ?? '').trim();
  const chipsetRaw = String(first.chipset ?? '').trim();
  const cameraRaw = String(first.camera ?? '').trim();
  const batteryRaw = String(first.battery ?? '').trim();
  const osRaw = String(first.os ?? '').trim();
  const resolutionRaw = String(first.resolution ?? '').trim();
  const refreshRateRaw = String(first.refreshRate ?? '').trim();
  const chargingRaw = String(first.charging ?? '').trim();
  const weightRaw = String(first.weight ?? '').trim();
  const dimensionsRaw = String(first.dimensions ?? '').trim();

  const hasCoreSpecs = Boolean(displayRaw && chipsetRaw && cameraRaw && batteryRaw);
  const specVerificationState = parseSpecVerification(
    first.specVerificationState,
    hasCoreSpecs
  );

  const display = displayRaw || NOT_VERIFIED_TEXT.en;
  const chipset = chipsetRaw || NOT_VERIFIED_TEXT.en;
  const camera = cameraRaw || NOT_VERIFIED_TEXT.en;
  const battery = batteryRaw || NOT_VERIFIED_TEXT.en;

  const overallStatus =
    variants[0]?.official.status ?? variants[0]?.unofficial.status ?? 'Available';
  const era = parseEra(first.era, releaseYear, overallStatus);

  return {
    duplicateVariantCount,
    phone: {
      id: phoneId,
      slug: phoneId,
      brand,
      model,
      category,
      releaseYear,
      era,
      specVerificationState,
      networkType,
      is5G: networkType === '5G',
      isFeatured: false,
      isLatest: era === 'New Release',
      image: primaryImage,
      gallery,
      basePriceBDT,
      priceNote: {
        en: 'Imported catalog entry — unverified fields labeled',
        bn: 'ইমপোর্টকৃত ক্যাটালগ তথ্য — যাচাইহীন তথ্য চিহ্নিত',
      },
      variants,
      colors,
      highlights: {
        display,
        chipset,
        camera,
        battery,
      },
      ratings: {
        overall: 4.0,
        display: 4.0,
        performance: 4.0,
        camera: 4.0,
        battery: 4.0,
        value: 4.0,
        reviewCount: 0,
      },
      verdict: {
        en: `${brand} ${model} (${releaseYear ?? era}) imported catalog profile.`,
        bn: `${brand} ${model} (${releaseYear ?? era}) ইমপোর্টকৃত ক্যাটালগ প্রোফাইল।`,
      },
      pros: [
        {
          en: 'Supports separate Official BD, Unofficial BD, and Launch BDT pricing per variant',
          bn: 'প্রতিটি ভ্যারিয়েন্টে আলাদা অফিশিয়াল, আনঅফিশিয়াল ও লঞ্চ মূল্য সমর্থিত',
        },
      ],
      cons: [
        {
          en:
            specVerificationState === 'unverified'
              ? 'Specifications or pricing partially unverified — verify before purchase'
              : 'Verify live showroom stock and warranty locally before purchasing',
          bn:
            specVerificationState === 'unverified'
              ? 'স্পেসিফিকেশন বা মূল্য আংশিক যাচাইকৃত নয় — কেনার আগে যাচাই করুন'
              : 'কেনার আগে স্থানীয় শোরুমে স্টক ও ওয়ারেন্টি যাচাই করুন',
        },
      ],
      specs: {
        network: {
          en: networkType === '5G' ? 'GSM / HSPA / LTE / 5G' : 'GSM / HSPA / LTE (4G)',
          bn: networkType === '5G' ? 'জিএসএম / এলটিই / ৫জি' : 'জিএসএম / এলটিই (৪জি)',
        },
        launchDate: releaseYear
          ? { en: `${releaseYear} (${era})`, bn: `${releaseYear}` }
          : NOT_VERIFIED_TEXT,
        availability: overallStatus,
        dimensions: dimensionsRaw || NOT_VERIFIED_TEXT.en,
        weight: weightRaw || NOT_VERIFIED_TEXT.en,
        build: NOT_VERIFIED_TEXT,
        sim: NOT_VERIFIED_TEXT,
        waterResistance: NOT_VERIFIED_TEXT,
        displayType: displayRaw ? { en: displayRaw, bn: displayRaw } : NOT_VERIFIED_TEXT,
        displaySize: displayRaw || NOT_VERIFIED_TEXT.en,
        resolution: resolutionRaw || NOT_VERIFIED_TEXT.en,
        refreshRate: refreshRateRaw || NOT_VERIFIED_TEXT.en,
        protection: NOT_VERIFIED_TEXT.en,
        os: osRaw ? { en: osRaw, bn: osRaw } : NOT_VERIFIED_TEXT,
        chipset,
        cpu: NOT_VERIFIED_TEXT.en,
        gpu: NOT_VERIFIED_TEXT.en,
        cardSlot: NOT_VERIFIED_TEXT,
        internalStorage: Array.from(new Set(variants.map((v) => v.storage))).join(' / '),
        mainCamera: cameraRaw ? { en: cameraRaw, bn: cameraRaw } : NOT_VERIFIED_TEXT,
        mainCameraFeatures: NOT_VERIFIED_TEXT,
        mainVideo: NOT_VERIFIED_TEXT.en,
        selfieCamera: NOT_VERIFIED_TEXT,
        selfieVideo: NOT_VERIFIED_TEXT.en,
        loudspeaker: NOT_VERIFIED_TEXT,
        jack35mm: NOT_VERIFIED_TEXT,
        wlan: NOT_VERIFIED_TEXT.en,
        bluetooth: NOT_VERIFIED_TEXT.en,
        nfc: NOT_VERIFIED_TEXT,
        usb: NOT_VERIFIED_TEXT.en,
        sensors: NOT_VERIFIED_TEXT,
        batteryCapacity: battery,
        charging: chargingRaw ? { en: chargingRaw, bn: chargingRaw } : NOT_VERIFIED_TEXT,
      },
    },
  };
}

export function parseBulkImport(
  rawInput: string,
  existingIds: ReadonlySet<string> = new Set(),
  skipExistingModels = false
): BulkImportResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      phones: [],
      variantCount: 0,
      skippedDuplicates: 0,
      duplicateIds: [],
      errors: ['Input is empty.'],
    };
  }

  const errors: string[] = [];
  const duplicateIds: string[] = [];
  let skippedDuplicates = 0;
  let records: Record<string, unknown>[] = [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : [parsed];

      const fullPhones: Phone[] = [];
      const seenFullIds = new Set<string>();
      const flatRows: Record<string, unknown>[] = [];

      list.forEach((item, index) => {
        if (!item || typeof item !== 'object') {
          errors.push(`JSON item #${index + 1} is not an object.`);
          return;
        }
        const obj = item as Record<string, unknown>;
        if (Array.isArray(obj.variants) && obj.specs) {
          const id = slugify(String(obj.id ?? ''));
          const model = String(obj.model ?? '').trim();
          if (!id || !model) {
            errors.push(`Phone object #${index + 1} is missing id or model.`);
            return;
          }
          if (seenFullIds.has(id) || (skipExistingModels && existingIds.has(id))) {
            skippedDuplicates += 1;
            duplicateIds.push(id);
            return;
          }
          seenFullIds.add(id);
          const media = getPhoneMedia(id);
          const candidate = obj as unknown as Phone;
          const colors =
            candidate.colors?.filter((c) => Boolean(c.image)) ?? media.colors;
          fullPhones.push({
            ...candidate,
            id,
            brand: normalizeBrandName(candidate.brand),
            colors,
            gallery: candidate.gallery?.length ? candidate.gallery : media.gallery,
            image: colors[0]?.image ?? media.colors[0]?.image ?? '',
          });
        } else {
          flatRows.push(obj);
        }
      });

      if (fullPhones.length > 0 && flatRows.length === 0) {
        const variantCount = fullPhones.reduce((sum, p) => sum + p.variants.length, 0);
        return {
          phones: fullPhones,
          variantCount,
          skippedDuplicates,
          duplicateIds,
          errors,
        };
      }

      records = flatRows;
    } catch (err) {
      return {
        phones: [],
        variantCount: 0,
        skippedDuplicates: 0,
        duplicateIds: [],
        errors: [`Invalid JSON syntax: ${err instanceof Error ? err.message : 'Parse error'}`],
      };
    }
  } else {
    records = parseCsvText(trimmed);
    if (records.length === 0) {
      return {
        phones: [],
        variantCount: 0,
        skippedDuplicates: 0,
        duplicateIds: [],
        errors: ['CSV requires a header row and at least one data row.'],
      };
    }
  }

  const grouped = new Map<string, Record<string, unknown>[]>();
  const canonicalBrandModelMap = new Map<string, string>();

  records.forEach((row, idx) => {
    const brand = String(row.brand ?? '').trim();
    const model = String(row.model ?? '').trim();
    if (!brand || !model) {
      errors.push(`Row ${idx + 1}: missing required "brand" or "model".`);
      return;
    }
    const normalizedBrand = normalizeBrandName(brand);
    const canonicalKey = `${normalizedBrand.toLowerCase()}::${model.toLowerCase()}`;
    const derivedId = slugify(String(row.id ?? `${normalizedBrand}-${model}`));
    if (!derivedId) {
      errors.push(`Row ${idx + 1}: could not derive a valid phone ID.`);
      return;
    }

    // Prevent creating two separate phone models for the exact same brand + model
    const existingCanonicalId = canonicalBrandModelMap.get(canonicalKey);
    const targetId = existingCanonicalId ?? derivedId;
    if (!existingCanonicalId) {
      canonicalBrandModelMap.set(canonicalKey, targetId);
    }

    if (skipExistingModels && existingIds.has(targetId)) {
      skippedDuplicates += 1;
      duplicateIds.push(targetId);
      return;
    }

    const bucket = grouped.get(targetId) ?? [];
    bucket.push(row);
    grouped.set(targetId, bucket);
  });

  const phones: Phone[] = [];
  const seenVariantKeys = new Set<string>();
  for (const [phoneId, rows] of grouped.entries()) {
    const built = buildPhoneFromGroup(phoneId, rows, seenVariantKeys, duplicateIds);
    skippedDuplicates += built.duplicateVariantCount;
    if (built.phone.variants.length > 0) {
      phones.push(built.phone);
    }
  }

  const variantCount = phones.reduce((sum, p) => sum + p.variants.length, 0);
  return { phones, variantCount, skippedDuplicates, duplicateIds, errors };
}

export const SAMPLE_CSV_TEMPLATE = `id,brand,model,category,releaseYear,era,networkType,modelNumber,ram,storage,colorId,colorNameEn,colorNameBn,colorHex,officialCurrentPriceBDT,officialPreviousPriceBDT,officialLaunchPriceBDT,officialStatus,officialVerificationState,officialWarrantyEn,officialWarrantyBn,officialLastVerifiedDate,officialSourceName,officialSourceUrl,unofficialCurrentPriceBDT,unofficialPreviousPriceBDT,unofficialLaunchPriceBDT,unofficialStatus,unofficialVerificationState,unofficialWarrantyEn,unofficialWarrantyBn,unofficialLastVerifiedDate,unofficialSourceName,unofficialSourceUrl,display,chipset,camera,battery
google-pixel-9a,Google Pixel,Pixel 9a,Midrange,2025,New Release,5G,G9A-US128,8GB,128GB,obsidian,Obsidian,অবসিডিয়ান,#1F2937,,,,Out of stock,unverified,Not officially launched in BD,বাংলাদেশে অফিশিয়াল নয়,,,,54990,57990,59990,Available,sample_demo,7-Day Replacement (Importer),৭ দিনের রিপ্লেসমেন্ট,2026-11-20,Sample BD Catalog,https://example.com/pixel-9a,6.3-inch 120Hz Actua OLED,Google Tensor G4,48MP Dual OIS,5100mAh · 23W
walton-xanon-x21,Walton,Walton Xanon X21,Budget,2024,Current,4G,WL-X21-8256,8GB,256GB,ocean-blue,Ocean Blue,ওশান ব্লু,#2563EB,18990,19990,20990,Available,sample_demo,1-Year Walton Care Official Warranty,১ বছরের ওয়ালটন অফিশিয়াল ওয়ারেন্টি,2026-11-22,Sample BD Catalog,https://example.com/walton-x21,,,,Out of stock,unverified,Official units only,শুধু অফিশিয়াল ইউনিট,,,,6.7-inch 120Hz AMOLED,Helio G99,64MP Triple AI,5000mAh · 33W`;

export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  [
    {
      id: 'poco-f7-pro',
      brand: 'POCO',
      model: 'POCO F7 Pro',
      category: 'Gaming',
      releaseYear: 2025,
      era: 'New Release',
      networkType: '5G',
      modelNumber: '24117RK2CG',
      ram: '12GB',
      storage: '256GB',
      colorId: 'cyber-black',
      colorNameEn: 'Cyber Black',
      colorNameBn: 'সাইবার ব্ল্যাক',
      colorHex: '#18181B',
      officialCurrentPriceBDT: null,
      officialStatus: 'Out of stock',
      officialVerificationState: 'unverified',
      officialWarrantyEn: 'Not officially launched',
      officialWarrantyBn: 'অফিশিয়ালি আসেনি',
      unofficialCurrentPriceBDT: 56990,
      unofficialPreviousPriceBDT: 59990,
      unofficialLaunchPriceBDT: 61990,
      unofficialStatus: 'Available',
      unofficialVerificationState: 'sample_demo',
      unofficialWarrantyEn: '7-Day Store Replacement',
      unofficialWarrantyBn: '৭ দিনের দোকান ওয়ারেন্টি',
      unofficialLastVerifiedDate: '2026-11-21',
      unofficialSourceName: 'Sample BD Catalog',
      unofficialSourceUrl: 'https://example.com/poco-f7-pro',
      display: '6.67-inch 2K 120Hz AMOLED',
      chipset: 'Snapdragon 8 Gen 3',
      camera: '50MP Light Fusion OIS',
      battery: '6000mAh · 90W HyperCharge',
    },
  ],
  null,
  2
);

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportPhonesToCSV(phones: Phone[]): string {
  const headers = [
    'id',
    'brand',
    'model',
    'category',
    'releaseYear',
    'era',
    'specVerificationState',
    'networkType',
    'modelNumber',
    'ram',
    'storage',
    'colorId',
    'colorNameEn',
    'colorNameBn',
    'officialCurrentPriceBDT',
    'officialPreviousPriceBDT',
    'officialLaunchPriceBDT',
    'officialStatus',
    'officialVerificationState',
    'officialWarrantyEn',
    'officialLastVerifiedDate',
    'officialSourceName',
    'officialSourceUrl',
    'unofficialCurrentPriceBDT',
    'unofficialPreviousPriceBDT',
    'unofficialLaunchPriceBDT',
    'unofficialStatus',
    'unofficialVerificationState',
    'unofficialWarrantyEn',
    'unofficialLastVerifiedDate',
    'unofficialSourceName',
    'unofficialSourceUrl',
    'display',
    'chipset',
    'camera',
    'battery',
  ];

  const rows: string[] = [headers.join(',')];
  for (const phone of phones) {
    for (const v of phone.variants) {
      const cells = [
        phone.id,
        phone.brand,
        phone.model,
        phone.category,
        phone.releaseYear ?? '',
        phone.era ?? '',
        phone.specVerificationState ?? 'sample_demo',
        phone.networkType,
        v.modelNumber,
        v.ram,
        v.storage,
        v.colorId,
        v.colorName.en,
        v.colorName.bn,
        v.official.currentPriceBDT ?? '',
        v.official.previousPriceBDT ?? '',
        v.official.launchPriceBDT ?? '',
        v.official.status,
        v.official.verificationState,
        v.official.warrantyType.en,
        v.official.lastVerifiedDate ?? '',
        v.official.sourceName,
        v.official.sourceUrl,
        v.unofficial.currentPriceBDT ?? '',
        v.unofficial.previousPriceBDT ?? '',
        v.unofficial.launchPriceBDT ?? '',
        v.unofficial.status,
        v.unofficial.verificationState,
        v.unofficial.warrantyType.en,
        v.unofficial.lastVerifiedDate ?? '',
        v.unofficial.sourceName,
        v.unofficial.sourceUrl,
        phone.highlights.display,
        phone.highlights.chipset,
        phone.highlights.camera,
        phone.highlights.battery,
      ];
      rows.push(cells.map(escapeCsvCell).join(','));
    }
  }
  return rows.join('\n');
}
