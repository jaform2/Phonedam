import {
  AvailabilityStatus,
  LocalizedText,
  NetworkType,
  Phone,
  PhoneColor,
  PhoneVariant,
  PriceRecord,
  PriceVerificationState,
} from '../types/phone';
import { getPhoneMedia } from './phoneMedia';

export interface VariantTierSeed {
  idPrefix: string;
  ram: string;
  storage: string;
  modelNumber: string;
  officialPriceBDT: number | null;
  officialPreviousPriceBDT?: number | null;
  officialLaunchPriceBDT?: number | null;
  officialStatus?: AvailabilityStatus;
  officialVerification?: PriceVerificationState;
  officialWarranty?: LocalizedText;
  officialLastVerifiedDate?: string | null;
  officialSourceName?: string;
  officialSourceUrl?: string;
  unofficialPriceBDT: number | null;
  unofficialPreviousPriceBDT?: number | null;
  unofficialLaunchPriceBDT?: number | null;
  unofficialStatus?: AvailabilityStatus;
  unofficialVerification?: PriceVerificationState;
  unofficialWarranty?: LocalizedText;
  unofficialLastVerifiedDate?: string | null;
  unofficialSourceName?: string;
  unofficialSourceUrl?: string;
}

export interface RawPhoneSeed
  extends Omit<
    Phone,
    'image' | 'colors' | 'gallery' | 'variants' | 'networkType' | 'basePriceBDT'
  > {
  networkType?: NetworkType;
  fallbackColors?: { id: string; name: LocalizedText; hex: string }[];
  variantTiers: VariantTierSeed[];
}

function makePriceRecord(
  channel: 'official' | 'unofficial',
  tier: VariantTierSeed
): PriceRecord {
  if (channel === 'official') {
    const price = tier.officialPriceBDT;
    const verification: PriceVerificationState =
      price === null
        ? 'unverified'
        : tier.officialVerification ?? 'sample_demo';
    return {
      currentPriceBDT: verification === 'unverified' ? null : price,
      previousPriceBDT: tier.officialPreviousPriceBDT ?? null,
      launchPriceBDT: tier.officialLaunchPriceBDT ?? price,
      status: tier.officialStatus ?? (price !== null ? 'Available' : 'Out of stock'),
      verificationState: verification,
      warrantyType:
        tier.officialWarranty ??
        (price !== null
          ? {
              en: '1-Year Official Brand Warranty (BD)',
              bn: '১ বছরের অফিশিয়াল ব্র্যান্ড ওয়ারেন্টি',
            }
          : {
              en: 'Not officially launched / unverified',
              bn: 'অফিশিয়াল তথ্য পাওয়া যায়নি',
            }),
      lastVerifiedDate:
        verification === 'unverified'
          ? null
          : tier.officialLastVerifiedDate ?? '2026-11-22',
      sourceName:
        tier.officialSourceName ??
        (verification === 'unverified'
          ? 'Unverified'
          : 'Sample Demo Catalog (BD)'),
      sourceUrl: tier.officialSourceUrl ?? '',
    };
  }

  const price = tier.unofficialPriceBDT;
  const verification: PriceVerificationState =
    price === null
      ? 'unverified'
      : tier.unofficialVerification ?? 'sample_demo';
  return {
    currentPriceBDT: verification === 'unverified' ? null : price,
    previousPriceBDT: tier.unofficialPreviousPriceBDT ?? null,
    launchPriceBDT: tier.unofficialLaunchPriceBDT ?? price,
    status: tier.unofficialStatus ?? (price !== null ? 'Available' : 'Out of stock'),
    verificationState: verification,
    warrantyType:
      tier.unofficialWarranty ??
      (price !== null
        ? {
            en: '7-Day Store Replacement / 1-Year Service',
            bn: '৭ দিনের রিপ্লেসমেন্ট / ১ বছরের সার্ভিস',
          }
        : {
            en: 'Official units / unverified',
            bn: 'আনঅফিশিয়াল তথ্য পাওয়া যায়নি',
          }),
    lastVerifiedDate:
      verification === 'unverified'
        ? null
        : tier.unofficialLastVerifiedDate ?? '2026-11-22',
    sourceName:
      tier.unofficialSourceName ??
      (verification === 'unverified'
        ? 'Unverified'
        : 'Sample Demo Catalog (BD)'),
    sourceUrl: tier.unofficialSourceUrl ?? '',
  };
}

export function hydratePhoneFromSeed(seed: RawPhoneSeed): Phone {
  const media = getPhoneMedia(seed.id);
  const colors: PhoneColor[] = media.colors;
  const variantColorSources =
    colors.length > 0
      ? colors.map((c) => ({ id: c.id, name: c.name }))
      : seed.fallbackColors ?? [
          {
            id: 'standard',
            name: { en: 'Standard Edition', bn: 'স্ট্যান্ডার্ড' },
          },
        ];

  const variants: PhoneVariant[] = [];
  for (const tier of seed.variantTiers) {
    const official = makePriceRecord('official', tier);
    const unofficial = makePriceRecord('unofficial', tier);
    for (const color of variantColorSources) {
      variants.push({
        id: `${tier.idPrefix}-${color.id}`,
        ram: tier.ram,
        storage: tier.storage,
        colorId: color.id,
        colorName: color.name,
        modelNumber: tier.modelNumber,
        official,
        unofficial,
      });
    }
  }

  const knownPrices = variants
    .flatMap((v) => [
      v.official.verificationState !== 'unverified'
        ? v.official.currentPriceBDT
        : null,
      v.unofficial.verificationState !== 'unverified'
        ? v.unofficial.currentPriceBDT
        : null,
    ])
    .filter((p): p is number => p !== null && p > 0);

  const networkType: NetworkType = seed.networkType ?? (seed.is5G ? '5G' : '4G');
  const yearMatch = seed.specs.launchDate.en.match(/\b(19\d{2}|20\d{2})\b/);
  const releaseYear = seed.releaseYear ?? (yearMatch ? Number(yearMatch[1]) : undefined);
  const era =
    seed.era ??
    (seed.specs.availability === 'Discontinued'
      ? 'Discontinued'
      : releaseYear && releaseYear >= 2025
        ? 'New Release'
        : releaseYear && releaseYear <= 2021
          ? 'Classic / Old'
          : seed.isLatest
            ? 'New Release'
            : 'Current');
  const specVerificationState = seed.specVerificationState ?? 'sample_demo';
  const { variantTiers: _vt, fallbackColors: _fc, ...rest } = seed;

  return {
    ...rest,
    releaseYear,
    era,
    specVerificationState,
    networkType,
    is5G: networkType === '5G',
    colors,
    gallery: media.gallery,
    image: colors[0]?.image ?? media.gallery[0]?.image ?? '',
    variants,
    basePriceBDT: knownPrices.length > 0 ? Math.min(...knownPrices) : null,
  };
}

export const ADDITIONAL_BRAND_SEEDS: RawPhoneSeed[] = [
  {
    id: 'redmi-turbo-4',
    slug: 'redmi-turbo-4',
    brand: 'Redmi',
    model: 'Redmi Turbo 4',
    category: 'Gaming',
    networkType: '5G',
    is5G: true,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'shadow-black', name: { en: 'Shadow Black', bn: 'শ্যাডো ব্ল্যাক' }, hex: '#18181B' },
      { id: 'ice-blue', name: { en: 'Ice Blue', bn: 'আইস ব্লু' }, hex: '#93C5FD' },
    ],
    variantTiers: [
      {
        idPrefix: 'rt4-12-256',
        ram: '12GB',
        storage: '256GB',
        modelNumber: '24129RT7AC',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: 39990,
        unofficialPreviousPriceBDT: 41990,
        unofficialLaunchPriceBDT: 42990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-18',
      },
    ],
    highlights: {
      display: '6.67" 1.5K 120Hz OLED',
      chipset: 'Dimensity 8400 Ultra',
      camera: '50MP Sony LYT-600 OIS',
      battery: '6550mAh · 90W Wired',
    },
    ratings: { overall: 4.5, display: 4.6, performance: 4.8, camera: 4.2, battery: 4.9, value: 4.7, reviewCount: 11 },
    verdict: {
      en: 'High-capacity silicon-carbon 6550mAh battery and Dimensity 8400 Ultra performance tailored for heavy gaming.',
      bn: '৬৫৫০ এমএএইচ ব্যাটারি ও ডাইমেনসিটি ৮৪০০ আল্ট্রা পারফরম্যান্সে ভারী গেমিংয়ের উপযোগী।',
    },
    pros: [{ en: 'Massive 6550mAh battery with 90W fast charging', bn: 'বিশাল ৬৫৫০ এমএএইচ ব্যাটারি ও ৯০ ওয়াট চার্জিং' }],
    cons: [{ en: 'Official Bangladesh release status unverified', bn: 'বাংলাদেশে অফিশিয়াল প্রাপ্যতা যাচাইকৃত নয়' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE / 5G', bn: 'জিএসএম / এলটিই / ৫জি' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '160.9 x 75.2 x 8.1 mm',
      weight: '203 g',
      build: { en: 'Glass front, polymer frame, IP68', bn: 'গ্লাস ফ্রন্ট, পলিমার ফ্রেম, IP68' },
      sim: { en: 'Dual Nano-SIM', bn: 'ডুয়াল ন্যানো-সিম' },
      waterResistance: { en: 'IP68 dust/water resistant', bn: 'IP68 ধুলা ও পানি প্রতিরোধী' },
      displayType: { en: 'AMOLED, 120Hz, 1.5K', bn: 'অ্যামোলেড, ১২০ হার্টজ, ১.৫কে' },
      displaySize: '6.67 inches',
      resolution: '1220 x 2712 pixels',
      refreshRate: '120Hz',
      protection: 'Gorilla Glass 5',
      os: { en: 'Android 15, HyperOS 2', bn: 'অ্যান্ড্রয়েড ১৫, হাইপারওএস ২' },
      chipset: 'MediaTek Dimensity 8400 Ultra (4 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G720 MC7',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '256GB UFS 4.0',
      mainCamera: { en: '50 MP (OIS) + 8 MP (ultrawide)', bn: '৫০ মেগাপিক্সেল (OIS) + ৮ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'Dual-LED flash, HDR', bn: 'ডুয়াল এলইডি ফ্ল্যাশ, এইচডিআর' },
      mainVideo: '4K@60fps',
      selfieCamera: { en: '20 MP', bn: '২০ মেগাপিক্সেল' },
      selfieVideo: '1080p@60fps',
      loudspeaker: { en: 'Stereo speakers', bn: 'স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 6',
      bluetooth: '5.4',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Optical fingerprint, IR blaster', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট, আইআর ব্লাস্টার' },
      batteryCapacity: '6550 mAh',
      charging: { en: '90W wired charging', bn: '৯০ ওয়াট ফাস্ট চার্জিং' },
    },
  },
  {
    id: 'poco-x7-pro',
    slug: 'poco-x7-pro',
    brand: 'POCO',
    model: 'POCO X7 Pro',
    category: 'Gaming',
    networkType: '5G',
    is5G: true,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'poco-yellow', name: { en: 'POCO Yellow', bn: 'পোকো ইয়েলো' }, hex: '#FACC15' },
      { id: 'obsidian-black', name: { en: 'Obsidian Black', bn: 'অবসিডিয়ান ব্ল্যাক' }, hex: '#18181B' },
    ],
    variantTiers: [
      {
        idPrefix: 'px7p-8-256',
        ram: '8GB',
        storage: '256GB',
        modelNumber: '2412DPC0AG',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: 36990,
        unofficialPreviousPriceBDT: 38990,
        unofficialLaunchPriceBDT: 39990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-19',
      },
      {
        idPrefix: 'px7p-12-512',
        ram: '12GB',
        storage: '512GB',
        modelNumber: '2412DPC0AG',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: 42990,
        unofficialPreviousPriceBDT: 44490,
        unofficialLaunchPriceBDT: 45990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-19',
      },
    ],
    highlights: {
      display: '6.67" 120Hz CrystalRes AMOLED',
      chipset: 'Dimensity 8400 Ultra (4nm)',
      camera: '50MP OIS + 8MP UW',
      battery: '6000mAh · 90W HyperCharge',
    },
    ratings: { overall: 4.6, display: 4.7, performance: 4.9, camera: 4.2, battery: 4.8, value: 4.8, reviewCount: 15 },
    verdict: {
      en: 'Flagship-grade UFS 4.0 storage and LiquidCool 4.0 thermals built for high-FPS gaming.',
      bn: 'UFS 4.0 স্টোরেজ ও লিকুইডকুল কুলিং সিস্টেমসহ হাই-এফপিএস গেমিংয়ের জন্য দুর্দান্ত।',
    },
    pros: [{ en: 'Fast UFS 4.0 storage and 90W charger included', bn: 'দ্রুত UFS 4.0 স্টোরেজ এবং ৯০ ওয়াট চার্জার' }],
    cons: [{ en: 'Official BD warranty channel not verified', bn: 'অফিশিয়াল বিডি ওয়ারেন্টি যাচাইকৃত নয়' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE / 5G', bn: 'জিএসএম / এলটিই / ৫জি' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '160.8 x 75.2 x 8.3 mm',
      weight: '195 g',
      build: { en: 'Gorilla Glass 7i front, IP68', bn: 'গরিলা গ্লাস ৭আই, IP68' },
      sim: { en: 'Dual Nano-SIM', bn: 'ডুয়াল ন্যানো-সিম' },
      waterResistance: { en: 'IP68 dust/water resistant', bn: 'IP68 ধুলা ও পানি প্রতিরোধী' },
      displayType: { en: 'AMOLED, 120Hz, Dolby Vision', bn: 'অ্যামোলেড, ১২০ হার্টজ, ডলবি ভিশন' },
      displaySize: '6.67 inches',
      resolution: '1220 x 2712 pixels',
      refreshRate: '120Hz',
      protection: 'Gorilla Glass 7i',
      os: { en: 'Android 15, HyperOS 2', bn: 'অ্যান্ড্রয়েড ১৫, হাইপারওএস ২' },
      chipset: 'MediaTek Dimensity 8400 Ultra (4 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G720 MC7',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '256GB / 512GB UFS 4.0',
      mainCamera: { en: '50 MP (OIS) + 8 MP (ultrawide)', bn: '৫০ মেগাপিক্সেল (OIS) + ৮ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'LED flash, HDR', bn: 'এলইডি ফ্ল্যাশ, এইচডিআর' },
      mainVideo: '4K@60fps',
      selfieCamera: { en: '20 MP', bn: '২০ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Stereo speakers', bn: 'স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 6',
      bluetooth: '5.4',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Optical fingerprint, IR blaster', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট, আইআর ব্লাস্টার' },
      batteryCapacity: '6000 mAh',
      charging: { en: '90W HyperCharge', bn: '৯০ ওয়াট হাইপারচার্জ' },
    },
  },
  {
    id: 'infinix-hot-50-pro-plus',
    slug: 'infinix-hot-50-pro-plus',
    brand: 'Infinix',
    model: 'Infinix Hot 50 Pro+',
    category: 'Budget',
    networkType: '4G',
    is5G: false,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'titanium-grey', name: { en: 'Titanium Grey', bn: 'টাইটানিয়াম গ্রে' }, hex: '#64748B' },
      { id: 'dreamy-purple', name: { en: 'Dreamy Purple', bn: 'ড্রিমি পার্পল' }, hex: '#8B5CF6' },
    ],
    variantTiers: [
      {
        idPrefix: 'ih50pp-8-256',
        ram: '8GB',
        storage: '256GB',
        modelNumber: 'X6880',
        officialPriceBDT: 22999,
        officialPreviousPriceBDT: 23999,
        officialLaunchPriceBDT: 24999,
        officialStatus: 'Available',
        officialVerification: 'sample_demo',
        officialLastVerifiedDate: '2026-11-20',
        unofficialPriceBDT: null,
        unofficialStatus: 'Out of stock',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.78" 120Hz Curved AMOLED',
      chipset: 'Helio G100 (6nm)',
      camera: '50MP Main + 13MP Selfie',
      battery: '5000mAh · 33W FastCharge',
    },
    ratings: { overall: 4.2, display: 4.5, performance: 4.0, camera: 4.0, battery: 4.4, value: 4.5, reviewCount: 19 },
    verdict: {
      en: 'Ultra-slim 6.8mm curved AMOLED design bringing JBL-tuned stereo speakers to the official BD budget tier.',
      bn: '৬.৮মিমি পাতলা কার্ভড অ্যামোলেড ও জেবিএল স্টেরিও স্পিকারসহ বাজেট সেগমেন্টে আকর্ষণীয় ফোন।',
    },
    pros: [{ en: 'Slim curved 120Hz AMOLED under ৳25,000', bn: '২৫ হাজারের নিচে পাতলা কার্ভড ১২০ হার্টজ অ্যামোলেড' }],
    cons: [{ en: '4G LTE connectivity only', bn: 'শুধু ৪জি নেটওয়ার্ক সাপোর্ট' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE (4G)', bn: 'জিএসএম / এলটিই (৪জি)' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '164.1 x 74.4 x 6.8 mm',
      weight: '162 g',
      build: { en: 'Gorilla Glass front, slim chassis', bn: 'গরিলা গ্লাস, আল্ট্রা-স্লিম বডি' },
      sim: { en: 'Dual Nano-SIM', bn: 'ডুয়াল ন্যানো-সিম' },
      waterResistance: { en: 'IP54 splash resistant', bn: 'IP54 পানির ছিটা প্রতিরোধী' },
      displayType: { en: 'AMOLED, 120Hz, 1300 nits peak', bn: 'অ্যামোলেড, ১২০ হার্টজ' },
      displaySize: '6.78 inches',
      resolution: '1080 x 2436 pixels',
      refreshRate: '120Hz',
      protection: 'Corning Gorilla Glass',
      os: { en: 'Android 14, XOS 14.5', bn: 'অ্যান্ড্রয়েড ১৪, এক্সওএস ১৪.৫' },
      chipset: 'MediaTek Helio G100 (6 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G57 MC2',
      cardSlot: { en: 'microSDXC', bn: 'মাইক্রোএসডি' },
      internalStorage: '256GB UFS 2.2',
      mainCamera: { en: '50 MP + 2 MP depth', bn: '৫০ মেগাপিক্সেল + ২ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'Dual-LED flash', bn: 'ডুয়াল এলইডি ফ্ল্যাশ' },
      mainVideo: '1440p@30fps',
      selfieCamera: { en: '13 MP', bn: '১৩ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Stereo speakers tuned by JBL', bn: 'জেবিএল টিউনড স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 5',
      bluetooth: '5.3',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Under-display fingerprint', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5000 mAh',
      charging: { en: '33W wired', bn: '৩৩ ওয়াট ওয়্যার্ড' },
    },
  },
  {
    id: 'google-pixel-9',
    slug: 'google-pixel-9',
    brand: 'Google Pixel',
    model: 'Google Pixel 9',
    category: 'Flagship',
    networkType: '5G',
    is5G: true,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'obsidian', name: { en: 'Obsidian', bn: 'অবসিডিয়ান' }, hex: '#1F2937' },
      { id: 'porcelain', name: { en: 'Porcelain', bn: 'পোরসেলিন' }, hex: '#F1EFEA' },
    ],
    variantTiers: [
      {
        idPrefix: 'gp9-12-128',
        ram: '12GB',
        storage: '128GB',
        modelNumber: 'G2YBB',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: 79990,
        unofficialPreviousPriceBDT: 84990,
        unofficialLaunchPriceBDT: 89990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-21',
      },
      {
        idPrefix: 'gp9-12-256',
        ram: '12GB',
        storage: '256GB',
        modelNumber: 'G2YBB',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: 88990,
        unofficialPreviousPriceBDT: 92990,
        unofficialLaunchPriceBDT: 97990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-21',
      },
    ],
    highlights: {
      display: '6.3" 120Hz Actua OLED',
      chipset: 'Google Tensor G4 (4nm)',
      camera: '50MP OIS + 48MP Ultrawide',
      battery: '4700mAh · 27W Wired',
    },
    ratings: { overall: 4.7, display: 4.7, performance: 4.5, camera: 4.9, battery: 4.4, value: 4.3, reviewCount: 16 },
    verdict: {
      en: 'Pure Pixel camera processing, ultrasonic fingerprint reader, and 7 years of Android OS updates.',
      bn: 'নিখুঁত পিক্সেল ক্যামেরা প্রসেসিং, আল্ট্রাসনিক ফিঙ্গারপ্রিন্ট ও ৭ বছরের ওএস আপডেট।',
    },
    pros: [{ en: '7-year OS commitment and flagship 48MP ultrawide', bn: '৭ বছরের ওএস আপডেট ও ৪৮ মেগাপিক্সেল আল্ট্রাওয়াইড' }],
    cons: [{ en: 'No official Google Store distribution in Bangladesh', bn: 'বাংলাদেশে অফিশিয়াল গুগল স্টোর নেই' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE / 5G', bn: 'জিএসএম / এলটিই / ৫জি' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '152.8 x 72 x 8.5 mm',
      weight: '198 g',
      build: { en: 'Aluminum frame, Gorilla Glass Victus 2, IP68', bn: 'অ্যালুমিনিয়াম ফ্রেম, গরিলা গ্লাস ভিক্টাস ২' },
      sim: { en: 'Nano-SIM + eSIM', bn: 'ন্যানো-সিম + ই-সিম' },
      waterResistance: { en: 'IP68 dust/water resistant', bn: 'IP68 ধুলা ও পানি প্রতিরোধী' },
      displayType: { en: 'OLED, 120Hz, 2700 nits peak', bn: 'ওলেড, ১২০ হার্টজ, ২৭০০ নিটস' },
      displaySize: '6.3 inches',
      resolution: '1080 x 2424 pixels',
      refreshRate: '120Hz',
      protection: 'Gorilla Glass Victus 2',
      os: { en: 'Android 14 (7 OS upgrades)', bn: 'অ্যান্ড্রয়েড ১৪ (৭টি আপডেট)' },
      chipset: 'Google Tensor G4 (4 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G715 MC7',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '128GB / 256GB UFS 3.1',
      mainCamera: { en: '50 MP (OIS) + 48 MP (ultrawide)', bn: '৫০ মেগাপিক্সেল (OIS) + ৪৮ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'Ultra-HDR, Best Take', bn: 'আল্ট্রা-এইচডিআর, বেস্ট টেক' },
      mainVideo: '4K@60fps',
      selfieCamera: { en: '10.5 MP, AF', bn: '১০.৫ মেগাপিক্সেল' },
      selfieVideo: '4K@60fps',
      loudspeaker: { en: 'Stereo speakers', bn: 'স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 7',
      bluetooth: '5.3',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 3.2',
      sensors: { en: 'Ultrasonic under-display fingerprint', bn: 'আল্ট্রাসনিক ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '4700 mAh',
      charging: { en: '27W wired, 15W wireless', bn: '২৭ ওয়াট ওয়্যার্ড, ১৫ ওয়াট ওয়্যারলেস' },
    },
  },
  {
    id: 'honor-200-5g',
    slug: 'honor-200-5g',
    brand: 'Honor',
    model: 'Honor 200 5G',
    category: 'Midrange',
    networkType: '5G',
    is5G: true,
    isFeatured: false,
    isLatest: false,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'moonlight-white', name: { en: 'Moonlight White', bn: 'মুনলাইট হোয়াইট' }, hex: '#F1F5F9' },
      { id: 'emerald-green', name: { en: 'Emerald Green', bn: 'এমারেল্ড গ্রিন' }, hex: '#0F766E' },
    ],
    variantTiers: [
      {
        idPrefix: 'h200-12-256',
        ram: '12GB',
        storage: '256GB',
        modelNumber: 'ELI-NX9',
        officialPriceBDT: 59990,
        officialPreviousPriceBDT: 62990,
        officialLaunchPriceBDT: 64990,
        officialStatus: 'Available',
        officialVerification: 'sample_demo',
        officialLastVerifiedDate: '2026-11-16',
        unofficialPriceBDT: 48990,
        unofficialPreviousPriceBDT: 50990,
        unofficialLaunchPriceBDT: 52990,
        unofficialStatus: 'Available',
        unofficialVerification: 'sample_demo',
        unofficialLastVerifiedDate: '2026-11-16',
      },
    ],
    highlights: {
      display: '6.7" 120Hz Quad-Curved OLED',
      chipset: 'Snapdragon 7 Gen 3',
      camera: '50MP OIS + 50MP 2.5x Telephoto',
      battery: '5200mAh · 100W SuperCharge',
    },
    ratings: { overall: 4.5, display: 4.7, performance: 4.4, camera: 4.7, battery: 4.6, value: 4.3, reviewCount: 14 },
    verdict: {
      en: 'Studio Harcourt portrait lighting and 100W silicon-carbon battery charging with dedicated 2.5x telephoto lens.',
      bn: 'স্টুডিও হারকোর্ট পোর্ট্রেট ও ১০০ ওয়াট চার্জিংসহ ২.৫x টেলিফটো ক্যামেরা সুবিধা।',
    },
    pros: [{ en: 'Dedicated 50MP 2.5x OIS telephoto portrait camera', bn: '৫০ মেগাপিক্সেল ২.৫x টেলিফটো পোর্ট্রেট ক্যামেরা' }],
    cons: [{ en: 'No official IP67/IP68 water rating', bn: 'অফিশিয়াল IP67/IP68 রেটিং নেই' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE / 5G', bn: 'জিএসএম / এলটিই / ৫জি' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '161.5 x 74.6 x 7.7 mm',
      weight: '187 g',
      build: { en: 'Glass front & back', bn: 'গ্লাস ফ্রন্ট ও ব্যাক' },
      sim: { en: 'Dual Nano-SIM + eSIM', bn: 'ডুয়াল সিম + ই-সিম' },
      waterResistance: { en: 'Basic splash protection', bn: 'হালকা পানির ছিটা সুরক্ষা' },
      displayType: { en: 'OLED, 120Hz, 4000 nits peak', bn: 'ওলেড, ১২০ হার্টজ, ৪০০০ নিটস' },
      displaySize: '6.7 inches',
      resolution: '1200 x 2664 pixels',
      refreshRate: '120Hz',
      protection: 'Aluminosilicate glass',
      os: { en: 'Android 14, MagicOS 8', bn: 'অ্যান্ড্রয়েড ১৪, ম্যাজিকওএস ৮' },
      chipset: 'Qualcomm Snapdragon 7 Gen 3 (4 nm)',
      cpu: 'Octa-core',
      gpu: 'Adreno 720',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '256GB',
      mainCamera: { en: '50 MP (OIS) + 50 MP (2.5x tele) + 12 MP (ultrawide)', bn: '৫০ মেগাপিক্সেল (OIS) + ৫০ মেগাপিক্সেল (টেলি) + ১২ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'Harcourt Portrait modes, LED flash', bn: 'হারকোর্ট পোর্ট্রেট মোড' },
      mainVideo: '4K@30fps',
      selfieCamera: { en: '50 MP', bn: '৫০ মেগাপিক্সেল' },
      selfieVideo: '4K@30fps',
      loudspeaker: { en: 'Stereo speakers', bn: 'স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 6',
      bluetooth: '5.3',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Under-display fingerprint', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5200 mAh',
      charging: { en: '100W SuperCharge', bn: '১০০ ওয়াট সুপারচার্জ' },
    },
  },
  {
    id: 'huawei-pura-70',
    slug: 'huawei-pura-70',
    brand: 'Huawei',
    model: 'Huawei Pura 70',
    category: 'Flagship',
    networkType: '4G',
    is5G: false,
    isFeatured: false,
    isLatest: false,
    priceNote: { en: 'BD pricing currently unverified', bn: 'বাংলাদেশ মূল্য বর্তমানে যাচাইকৃত নয়' },
    fallbackColors: [
      { id: 'snowy-white', name: { en: 'Snowy White', bn: 'স্নোয়ি হোয়াইট' }, hex: '#F8FAFC' },
      { id: 'feather-black', name: { en: 'Feather Black', bn: 'ফেদার ব্ল্যাক' }, hex: '#1E293B' },
    ],
    variantTiers: [
      {
        idPrefix: 'hp70-12-256',
        ram: '12GB',
        storage: '256GB',
        modelNumber: 'ADY-LX9',
        officialPriceBDT: null,
        officialStatus: 'Out of stock',
        officialVerification: 'unverified',
        unofficialPriceBDT: null,
        unofficialStatus: 'Out of stock',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.6" 120Hz LTPO OLED',
      chipset: 'Kirin 9000S1 / 9010',
      camera: '50MP Variable Aperture + 5x Tele',
      battery: '4900mAh · 66W Wired',
    },
    ratings: { overall: 4.3, display: 4.7, performance: 4.0, camera: 4.8, battery: 4.4, value: 3.6, reviewCount: 7 },
    verdict: {
      en: 'Flagship variable-aperture optics, though Bangladesh market pricing and Google Mobile Services require verification.',
      bn: 'ফ্ল্যাগশিপ ভ্যারিয়েবল অ্যাপারচার ক্যামেরা থাকলেও বাংলাদেশে বাজারদর ও গুগল সার্ভিস যাচাই সাপেক্ষ।',
    },
    pros: [{ en: 'Physical variable f/1.4–f/4.0 main camera aperture', bn: 'ফিজিক্যাল ভ্যারিয়েবল অ্যাপারচার ক্যামেরা' }],
    cons: [{ en: 'BD pricing not verified; lacks native GMS out of the box', bn: 'বিডি মূল্য যাচাইকৃত নয় ও নেটিভ গুগল সার্ভিস নেই' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE (4G Global)', bn: 'জিএসএম / এলটিই (৪জি)' },
      launchDate: { en: 'Reference Record', bn: 'রেফারেন্স রেকর্ড' },
      availability: 'Out of stock',
      dimensions: '157.6 x 74.3 x 8 mm',
      weight: '207 g',
      build: { en: 'Kunlun Glass 2, aluminum frame, IP68', bn: 'কুনলুন গ্লাস ২, IP68' },
      sim: { en: 'Dual Nano-SIM', bn: 'ডুয়াল ন্যানো-সিম' },
      waterResistance: { en: 'IP68 dust/water resistant', bn: 'IP68 ধুলা ও পানি প্রতিরোধী' },
      displayType: { en: 'LTPO OLED, 120Hz', bn: 'এলটিপিও ওলেড, ১২০ হার্টজ' },
      displaySize: '6.6 inches',
      resolution: '1256 x 2760 pixels',
      refreshRate: '120Hz',
      protection: 'Kunlun Glass 2',
      os: { en: 'EMUI 14.2', bn: 'ইএমইউআই ১৪.২' },
      chipset: 'Kirin 9000S1',
      cpu: 'Octa-core',
      gpu: 'Maleoon 910',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '256GB',
      mainCamera: { en: '50 MP (OIS) + 12 MP (5x tele) + 13 MP (UW)', bn: '৫০ মেগাপিক্সেল + ১২ মেগাপিক্সেল (৫x) + ১৩ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'Variable aperture, laser AF', bn: 'ভ্যারিয়েবল অ্যাপারচার' },
      mainVideo: '4K',
      selfieCamera: { en: '13 MP', bn: '১৩ মেগাপিক্সেল' },
      selfieVideo: '4K',
      loudspeaker: { en: 'Stereo speakers', bn: 'স্টেরিও স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 6',
      bluetooth: '5.2',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 3.1',
      sensors: { en: 'Under-display fingerprint', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '4900 mAh',
      charging: { en: '66W wired, 50W wireless', bn: '৬৬ ওয়াট ওয়্যার্ড, ৫০ ওয়াট ওয়্যারলেস' },
    },
  },
  {
    id: 'nokia-g42-5g',
    slug: 'nokia-g42-5g',
    brand: 'Nokia',
    model: 'Nokia G42 5G',
    category: 'Budget',
    networkType: '5G',
    is5G: true,
    isFeatured: false,
    isLatest: false,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'so-purple', name: { en: 'So Purple', bn: 'সো পার্পল' }, hex: '#7E22CE' },
      { id: 'so-grey', name: { en: 'So Grey', bn: 'সো গ্রে' }, hex: '#64748B' },
    ],
    variantTiers: [
      {
        idPrefix: 'ng42-6-128',
        ram: '6GB',
        storage: '128GB',
        modelNumber: 'TA-1581',
        officialPriceBDT: 21990,
        officialPreviousPriceBDT: 23990,
        officialLaunchPriceBDT: 24990,
        officialStatus: 'Discontinued',
        officialVerification: 'sample_demo',
        officialLastVerifiedDate: '2026-10-30',
        unofficialPriceBDT: null,
        unofficialStatus: 'Discontinued',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.56" 90Hz IPS LCD',
      chipset: 'Snapdragon 480+ 5G',
      camera: '50MP Main + 8MP Selfie',
      battery: '5000mAh · 20W Wired',
    },
    ratings: { overall: 3.9, display: 3.8, performance: 4.0, camera: 3.9, battery: 4.4, value: 4.0, reviewCount: 9 },
    verdict: {
      en: 'Clean stock Android and QuickFix repairable back cover with 5G support in an older budget tier.',
      bn: 'ক্লিন স্টক অ্যান্ড্রয়েড ও সহজে মেরামতযোগ্য বডির একটি ৫জি বাজেট ফোন।',
    },
    pros: [{ en: 'Clean Android experience with 3.5mm jack & microSD', bn: 'ক্লিন অ্যান্ড্রয়েড, ৩.৫মিমি জ্যাক ও মাইক্রোএসডি স্লট' }],
    cons: [{ en: 'HD+ LCD panel; stock largely discontinued in retail', bn: 'এইচডি+ এলসিডি স্ক্রিন ও নতুন স্টক সীমিত' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE / 5G', bn: 'জিএসএম / এলটিই / ৫জি' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Discontinued',
      dimensions: '165 x 75.8 x 8.6 mm',
      weight: '193.8 g',
      build: { en: 'Gorilla Glass 3, recycled plastic back', bn: 'গরিলা গ্লাস ৩, রিসাইকেলড প্লাস্টিক' },
      sim: { en: 'Hybrid Dual SIM', bn: 'হাইব্রিড ডুয়াল সিম' },
      waterResistance: { en: 'IP52 splash resistant', bn: 'IP52 হালকা পানির ছিটা প্রতিরোধী' },
      displayType: { en: 'IPS LCD, 90Hz', bn: 'আইপিএস এলসিডি, ৯০ হার্টজ' },
      displaySize: '6.56 inches',
      resolution: '720 x 1612 pixels',
      refreshRate: '90Hz',
      protection: 'Gorilla Glass 3',
      os: { en: 'Android 13 (upgradable)', bn: 'অ্যান্ড্রয়েড ১৩' },
      chipset: 'Snapdragon 480+ 5G (8 nm)',
      cpu: 'Octa-core',
      gpu: 'Adreno 619',
      cardSlot: { en: 'microSDXC (shared)', bn: 'মাইক্রোএসডি' },
      internalStorage: '128GB',
      mainCamera: { en: '50 MP + 2 MP + 2 MP', bn: '৫০ মেগাপিক্সেল + ২ + ২' },
      mainCameraFeatures: { en: 'LED flash, HDR', bn: 'এলইডি ফ্ল্যাশ' },
      mainVideo: '1080p@60fps',
      selfieCamera: { en: '8 MP', bn: '৮ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Single speaker', bn: 'সিঙ্গেল স্পিকার' },
      jack35mm: { en: 'Yes', bn: 'আছে' },
      wlan: 'Wi-Fi 6',
      bluetooth: '5.1',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Side-mounted fingerprint', bn: 'সাইড ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5000 mAh',
      charging: { en: '20W wired', bn: '২০ ওয়াট ওয়্যার্ড' },
    },
  },
  {
    id: 'walton-orbit-y70',
    slug: 'walton-orbit-y70',
    brand: 'Walton',
    model: 'Walton Orbit Y70',
    category: 'Budget',
    networkType: '4G',
    is5G: false,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample Bangladesh local brand reference', bn: 'নমুনা বাংলাদেশি ব্র্যান্ড ডেটা' },
    fallbackColors: [
      { id: 'deep-cyan', name: { en: 'Deep Cyan', bn: 'ডিপ সায়ান' }, hex: '#0E7490' },
      { id: 'graphite-black', name: { en: 'Graphite Black', bn: 'গ্রাফাইট ব্ল্যাক' }, hex: '#1E293B' },
    ],
    variantTiers: [
      {
        idPrefix: 'woy70-6-128',
        ram: '6GB',
        storage: '128GB',
        modelNumber: 'WL-OY70-6128',
        officialPriceBDT: 12990,
        officialPreviousPriceBDT: 13490,
        officialLaunchPriceBDT: 13990,
        officialStatus: 'Available',
        officialVerification: 'sample_demo',
        officialWarranty: {
          en: '1-Year Walton Official Service Warranty (Made in BD)',
          bn: '১ বছরের ওয়ালটন অফিশিয়াল সার্ভিস ওয়ারেন্টি',
        },
        officialLastVerifiedDate: '2026-11-22',
        unofficialPriceBDT: null,
        unofficialStatus: 'Out of stock',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.6" 90Hz Punch-Hole IPS',
      chipset: 'Unisoc T616 (12nm)',
      camera: '50MP AI Dual + 8MP Selfie',
      battery: '5000mAh · 18W Type-C',
    },
    ratings: { overall: 4.0, display: 3.9, performance: 3.9, camera: 3.8, battery: 4.4, value: 4.5, reviewCount: 18 },
    verdict: {
      en: 'Locally assembled Walton budget smartphone offering nationwide service center warranty under ৳14,000.',
      bn: 'দেশীয় ব্র্যান্ড ওয়ালটনের বাজেট ফোন, সারাদেশে সার্ভিস সেন্টার সুবিধাসহ ১৪ হাজারের নিচে।',
    },
    pros: [{ en: 'Wide official Walton Care service coverage across Bangladesh', bn: 'সারাদেশে ওয়ালটন কেয়ার সার্ভিস সুবিধা' }],
    cons: [{ en: 'HD+ IPS display and 4G LTE only', bn: 'এইচডি+ আইপিএস ডিসপ্লে এবং শুধু ৪জি' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE (4G)', bn: 'জিএসএম / এলটিই (৪জি)' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '164.5 x 76 x 8.4 mm',
      weight: '192 g',
      build: { en: 'Glass front, polycarbonate back', bn: 'গ্লাস ফ্রন্ট, পলিকার্বোনেট বডি' },
      sim: { en: 'Dual Nano-SIM + microSD', bn: 'ডুয়াল সিম + মেমোরি স্লট' },
      waterResistance: { en: 'Standard build', bn: 'স্ট্যান্ডার্ড বডি' },
      displayType: { en: 'IPS LCD, 90Hz', bn: 'আইপিএস এলসিডি, ৯০ হার্টজ' },
      displaySize: '6.6 inches',
      resolution: '720 x 1612 pixels',
      refreshRate: '90Hz',
      protection: 'Toughened Glass',
      os: { en: 'Android 14', bn: 'অ্যান্ড্রয়েড ১৪' },
      chipset: 'Unisoc Tiger T616 (12 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G57 MP1',
      cardSlot: { en: 'Dedicated microSD', bn: 'আলাদা মেমোরি স্লট' },
      internalStorage: '128GB UFS 2.2',
      mainCamera: { en: '50 MP + auxiliary sensor', bn: '৫০ মেগাপিক্সেল + অক্সিলারি' },
      mainCameraFeatures: { en: 'LED flash, HDR', bn: 'এলইডি ফ্ল্যাশ' },
      mainVideo: '1080p@30fps',
      selfieCamera: { en: '8 MP', bn: '৮ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Single speaker', bn: 'সিঙ্গেল স্পিকার' },
      jack35mm: { en: 'Yes', bn: 'আছে' },
      wlan: 'Wi-Fi 5',
      bluetooth: '5.0',
      nfc: { en: 'No', bn: 'নেই' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Side-mounted fingerprint', bn: 'সাইড ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5000 mAh',
      charging: { en: '18W wired', bn: '১৮ ওয়াট ওয়্যার্ড' },
    },
  },
  {
    id: 'symphony-innova-30',
    slug: 'symphony-innova-30',
    brand: 'Symphony',
    model: 'Symphony Innova 30',
    category: 'Budget',
    networkType: '4G',
    is5G: false,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample Bangladesh local brand reference', bn: 'নমুনা বাংলাদেশি ব্র্যান্ড ডেটা' },
    fallbackColors: [
      { id: 'mirror-silver', name: { en: 'Mirror Silver', bn: 'মিরর সিলভার' }, hex: '#CBD5E1' },
      { id: 'space-green', name: { en: 'Space Green', bn: 'স্পেস গ্রিন' }, hex: '#14532D' },
    ],
    variantTiers: [
      {
        idPrefix: 'syi30-8-128',
        ram: '8GB',
        storage: '128GB',
        modelNumber: 'SY-INN30-8128',
        officialPriceBDT: 13999,
        officialPreviousPriceBDT: 14499,
        officialLaunchPriceBDT: 14999,
        officialStatus: 'Available',
        officialVerification: 'sample_demo',
        officialWarranty: {
          en: '1-Year Symphony Official Warranty (BD)',
          bn: '১ বছরের সিম্ফনি অফিশিয়াল ওয়ারেন্টি',
        },
        officialLastVerifiedDate: '2026-11-20',
        unofficialPriceBDT: null,
        unofficialStatus: 'Out of stock',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.56" 90Hz Punch-Hole IPS',
      chipset: 'Unisoc T616 (12nm)',
      camera: '108MP Main + 8MP Selfie',
      battery: '5000mAh · 18W Type-C',
    },
    ratings: { overall: 4.1, display: 4.0, performance: 3.9, camera: 4.1, battery: 4.4, value: 4.6, reviewCount: 21 },
    verdict: {
      en: 'Value-focused local Symphony release bringing 8GB RAM and a 108MP sensor to budget buyers.',
      bn: 'কম বাজেটে ৮ জিবি র‍্যাম ও ১০৮ মেগাপিক্সেল ক্যামেরা নিয়ে সিম্ফনির জনপ্রিয় মডেল।',
    },
    pros: [{ en: '8GB RAM and 108MP camera at entry-level price', bn: 'স্বল্প বাজেটে ৮ জিবি র‍্যাম ও ১০৮ মেগাপিক্সেল ক্যামেরা' }],
    cons: [{ en: '720p screen resolution', bn: '৭২০পি স্ক্রিন রেজোলিউশন' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE (4G)', bn: 'জিএসএম / এলটিই (৪জি)' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '164.2 x 75.5 x 8.5 mm',
      weight: '195 g',
      build: { en: 'Glass back finish, plastic frame', bn: 'গ্লাস ব্যাক ফিনিশ' },
      sim: { en: 'Dual Nano-SIM + microSD', bn: 'ডুয়াল সিম + মেমোরি স্লট' },
      waterResistance: { en: 'Standard build', bn: 'স্ট্যান্ডার্ড বডি' },
      displayType: { en: 'IPS LCD, 90Hz', bn: 'আইপিএস এলসিডি, ৯০ হার্টজ' },
      displaySize: '6.56 inches',
      resolution: '720 x 1612 pixels',
      refreshRate: '90Hz',
      protection: 'Toughened Glass',
      os: { en: 'Android 13 / 14', bn: 'অ্যান্ড্রয়েড ১৩ / ১৪' },
      chipset: 'Unisoc Tiger T616 (12 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G57 MP1',
      cardSlot: { en: 'Dedicated microSD', bn: 'আলাদা মেমোরি স্লট' },
      internalStorage: '128GB',
      mainCamera: { en: '108 MP + 2 MP macro', bn: '১০৮ মেগাপিক্সেল + ২ মেগাপিক্সেল' },
      mainCameraFeatures: { en: 'LED flash, HDR', bn: 'এলইডি ফ্ল্যাশ' },
      mainVideo: '1080p@30fps',
      selfieCamera: { en: '8 MP', bn: '৮ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Single speaker', bn: 'সিঙ্গেল স্পিকার' },
      jack35mm: { en: 'Yes', bn: 'আছে' },
      wlan: 'Wi-Fi 5',
      bluetooth: '5.0',
      nfc: { en: 'No', bn: 'নেই' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'Side-mounted fingerprint', bn: 'সাইড ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5000 mAh',
      charging: { en: '18W wired', bn: '১৮ ওয়াট ওয়্যার্ড' },
    },
  },
  {
    id: 'itel-s25-ultra',
    slug: 'itel-s25-ultra',
    brand: 'itel',
    model: 'itel S25 Ultra',
    category: 'Budget',
    networkType: '4G',
    is5G: false,
    isFeatured: false,
    isLatest: true,
    priceNote: { en: 'Sample reference data (BDT)', bn: 'নমুনা রেফারেন্স ডেটা (টাকা)' },
    fallbackColors: [
      { id: 'komodo-ocean', name: { en: 'Komodo Ocean', bn: 'কোমোডো ওশান' }, hex: '#0284C7' },
      { id: 'meteor-titanium', name: { en: 'Meteor Titanium', bn: 'মিটিওর টাইটানিয়াম' }, hex: '#475569' },
    ],
    variantTiers: [
      {
        idPrefix: 'its25u-8-256',
        ram: '8GB',
        storage: '256GB',
        modelNumber: 'S686LN',
        officialPriceBDT: 19990,
        officialPreviousPriceBDT: null,
        officialLaunchPriceBDT: 19990,
        officialStatus: 'Available',
        officialVerification: 'sample_demo',
        officialLastVerifiedDate: '2026-11-21',
        unofficialPriceBDT: null,
        unofficialStatus: 'Out of stock',
        unofficialVerification: 'unverified',
      },
    ],
    highlights: {
      display: '6.78" 120Hz 3D Curved AMOLED',
      chipset: 'Unisoc T620 (12nm)',
      camera: '50MP Main + 32MP Selfie',
      battery: '5000mAh · 18W Type-C',
    },
    ratings: { overall: 4.1, display: 4.5, performance: 3.8, camera: 4.0, battery: 4.4, value: 4.5, reviewCount: 12 },
    verdict: {
      en: 'Brings a Gorilla Glass 7i curved 120Hz AMOLED panel and 256GB storage under ৳20,000.',
      bn: '২০ হাজারের নিচে গরিলা গ্লাস ৭আই কার্ভড ১২০ হার্টজ অ্যামোলেড ও ২৫৬ জিবি স্টোরেজ।',
    },
    pros: [{ en: 'Gorilla Glass 7i and 3D curved AMOLED at budget price', bn: 'বাজেট দামে গরিলা গ্লাস ৭আই ও কার্ভড অ্যামোলেড' }],
    cons: [{ en: 'Entry-level chipset and 18W charging speed', bn: 'সাধারণ চিপসেট ও ১৮ ওয়াট চার্জিং' }],
    specs: {
      network: { en: 'GSM / HSPA / LTE (4G)', bn: 'জিএসএম / এলটিই (৪জি)' },
      launchDate: { en: 'Sample Catalog Entry', bn: 'নমুনা ডেটাবেস এন্ট্রি' },
      availability: 'Available',
      dimensions: '164.2 x 74.9 x 6.9 mm',
      weight: '163 g',
      build: { en: 'Gorilla Glass 7i, IP64', bn: 'গরিলা গ্লাস ৭আই, IP64' },
      sim: { en: 'Dual Nano-SIM', bn: 'ডুয়াল ন্যানো-সিম' },
      waterResistance: { en: 'IP64 dust & splash resistant', bn: 'IP64 ধুলা ও পানির ছিটা প্রতিরোধী' },
      displayType: { en: '3D Curved AMOLED, 120Hz', bn: '৩ডি কার্ভড অ্যামোলেড, ১২০ হার্টজ' },
      displaySize: '6.78 inches',
      resolution: '1080 x 2436 pixels',
      refreshRate: '120Hz',
      protection: 'Corning Gorilla Glass 7i',
      os: { en: 'Android 14, itel OS 14.5', bn: 'অ্যান্ড্রয়েড ১৪, আইটেল ওএস' },
      chipset: 'Unisoc T620 (12 nm)',
      cpu: 'Octa-core',
      gpu: 'Mali-G57 MP1',
      cardSlot: { en: 'No', bn: 'নেই' },
      internalStorage: '256GB UFS 2.2',
      mainCamera: { en: '50 MP + macro lens', bn: '৫০ মেগাপিক্সেল + ম্যাক্রো' },
      mainCameraFeatures: { en: 'LED flash, HDR', bn: 'এলইডি ফ্ল্যাশ' },
      mainVideo: '1080p@30fps',
      selfieCamera: { en: '32 MP', bn: '৩২ মেগাপিক্সেল' },
      selfieVideo: '1080p@30fps',
      loudspeaker: { en: 'Single speaker', bn: 'সিঙ্গেল স্পিকার' },
      jack35mm: { en: 'No', bn: 'নেই' },
      wlan: 'Wi-Fi 5',
      bluetooth: '5.2',
      nfc: { en: 'Yes', bn: 'আছে' },
      usb: 'USB Type-C 2.0',
      sensors: { en: 'In-display fingerprint', bn: 'ইন-ডিসপ্লে ফিঙ্গারপ্রিন্ট' },
      batteryCapacity: '5000 mAh',
      charging: { en: '18W wired', bn: '১৮ ওয়াট ওয়্যার্ড' },
    },
  },
];
