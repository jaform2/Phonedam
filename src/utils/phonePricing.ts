import {
  AvailabilityStatus,
  Language,
  Phone,
  PhoneVariant,
  PriceRecord,
} from '../types/phone';

export function isVerifiedOrSamplePriced(record: PriceRecord): boolean {
  return (
    record.currentPriceBDT !== null &&
    record.currentPriceBDT > 0 &&
    record.verificationState !== 'unverified'
  );
}

export function getEffectiveChannelPrice(record: PriceRecord): number | null {
  return isVerifiedOrSamplePriced(record) ? record.currentPriceBDT : null;
}

export function getPhoneChannelMinPrice(
  phone: Phone,
  channel: 'official' | 'unofficial'
): number | null {
  let min: number | null = null;
  for (const variant of phone.variants) {
    const price = getEffectiveChannelPrice(variant[channel]);
    if (price !== null && (min === null || price < min)) {
      min = price;
    }
  }
  return min;
}

export function getPhoneLowestKnownPrice(
  phone: Phone,
  channelFilter: '' | 'official' | 'unofficial' = ''
): number | null {
  if (channelFilter === 'official') {
    return getPhoneChannelMinPrice(phone, 'official');
  }
  if (channelFilter === 'unofficial') {
    return getPhoneChannelMinPrice(phone, 'unofficial');
  }
  const off = getPhoneChannelMinPrice(phone, 'official');
  const unoff = getPhoneChannelMinPrice(phone, 'unofficial');
  if (off !== null && unoff !== null) return Math.min(off, unoff);
  return off ?? unoff ?? phone.basePriceBDT;
}

export function getPhoneChannelRecord(
  phone: Phone,
  channel: 'official' | 'unofficial'
): PriceRecord | null {
  if (phone.variants.length === 0) return null;
  const priced = phone.variants
    .map((v) => v[channel])
    .filter((r) => isVerifiedOrSamplePriced(r))
    .sort((a, b) => (a.currentPriceBDT ?? Infinity) - (b.currentPriceBDT ?? Infinity));
  if (priced.length > 0) return priced[0];
  return phone.variants[0][channel];
}

export function getUniqueRamStorageConfigs(
  phone: Phone
): { key: string; ram: string; storage: string }[] {
  const seen = new Set<string>();
  const configs: { key: string; ram: string; storage: string }[] = [];
  for (const v of phone.variants) {
    const key = `${v.ram}|${v.storage}`;
    if (!seen.has(key)) {
      seen.add(key);
      configs.push({ key, ram: v.ram, storage: v.storage });
    }
  }
  return configs;
}

export function findMatchingVariant(
  phone: Phone,
  ram: string,
  storage: string,
  colorId?: string
): PhoneVariant | undefined {
  if (colorId) {
    const exact = phone.variants.find(
      (v) => v.ram === ram && v.storage === storage && v.colorId === colorId
    );
    if (exact) return exact;
  }
  return phone.variants.find((v) => v.ram === ram && v.storage === storage);
}

export function getPhoneAllAvailabilities(phone: Phone): Set<AvailabilityStatus> {
  const statuses = new Set<AvailabilityStatus>();
  statuses.add(phone.specs.availability);
  for (const v of phone.variants) {
    statuses.add(v.official.status);
    statuses.add(v.unofficial.status);
  }
  return statuses;
}

export function getPhoneLatestVerifiedDate(phone: Phone): string | null {
  let latest: string | null = null;
  for (const v of phone.variants) {
    for (const date of [v.official.lastVerifiedDate, v.unofficial.lastVerifiedDate]) {
      if (date && (!latest || date > latest)) {
        latest = date;
      }
    }
  }
  return latest;
}

export function formatVerificationDate(dateStr: string | null, lang: Language): string {
  if (!dateStr) return lang === 'bn' ? 'যাচাইকৃত নয়' : 'Not verified';
  if (lang === 'en') return dateStr;
  const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return dateStr.replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
