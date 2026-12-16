export type Language = 'en' | 'bn';

export type ViewRoute =
  | 'home'
  | 'phones'
  | 'detail'
  | 'compare'
  | 'reviews'
  | 'news'
  | 'guides'
  | 'admin';

export interface LocalizedText {
  en: string;
  bn: string;
}

export type AvailabilityStatus = 'Available' | 'Out of stock' | 'Discontinued';

export type PriceVerificationState = 'verified' | 'unverified' | 'sample_demo';

export type SpecVerificationState = 'verified_reference' | 'unverified' | 'sample_demo';

export type PhoneEra = 'New Release' | 'Current' | 'Classic / Old' | 'Discontinued';

export type NetworkType = '4G' | '5G';

export interface PriceRecord {
  currentPriceBDT: number | null;
  previousPriceBDT: number | null;
  launchPriceBDT: number | null;
  status: AvailabilityStatus;
  verificationState: PriceVerificationState;
  warrantyType: LocalizedText;
  lastVerifiedDate: string | null;
  sourceName: string;
  sourceUrl: string;
}

export interface PhoneVariant {
  id: string;
  ram: string;
  storage: string;
  colorId: string;
  colorName: LocalizedText;
  modelNumber: string;
  official: PriceRecord;
  unofficial: PriceRecord;
}

export interface PhoneColor {
  id: string;
  name: LocalizedText;
  hex: string;
  image: string;
}

export type PhoneGalleryViewType = 'back' | 'front' | 'side' | 'camera';

export interface PhoneGalleryItem {
  id: string;
  view: PhoneGalleryViewType;
  label: LocalizedText;
  image: string;
  colorId?: string;
}

export interface PhoneRatings {
  overall: number;
  display: number;
  performance: number;
  camera: number;
  battery: number;
  value: number;
  reviewCount: number;
}

export interface PhoneSpecs {
  network: LocalizedText;
  launchDate: LocalizedText;
  availability: AvailabilityStatus;
  dimensions: string;
  weight: string;
  build: LocalizedText;
  sim: LocalizedText;
  waterResistance: LocalizedText;
  displayType: LocalizedText;
  displaySize: string;
  resolution: string;
  refreshRate: string;
  protection: string;
  os: LocalizedText;
  chipset: string;
  cpu: string;
  gpu: string;
  cardSlot: LocalizedText;
  internalStorage: string;
  mainCamera: LocalizedText;
  mainCameraFeatures: LocalizedText;
  mainVideo: string;
  selfieCamera: LocalizedText;
  selfieVideo: string;
  loudspeaker: LocalizedText;
  jack35mm: LocalizedText;
  wlan: string;
  bluetooth: string;
  nfc: LocalizedText;
  usb: string;
  sensors: LocalizedText;
  batteryCapacity: string;
  charging: LocalizedText;
}

export interface Phone {
  id: string;
  slug: string;
  brand: string;
  model: string;
  category: 'Flagship' | 'Midrange' | 'Budget' | 'Gaming';
  releaseYear?: number;
  era?: PhoneEra;
  specVerificationState?: SpecVerificationState;
  dataOrigin?: 'verified' | 'sample_demo' | 'unverified';
  isDeleted?: boolean;
  updatedAtMs?: number;
  networkType: NetworkType;
  is5G: boolean;
  isFeatured: boolean;
  isLatest: boolean;
  image: string;
  gallery: PhoneGalleryItem[];
  basePriceBDT: number | null;
  priceNote: LocalizedText;
  variants: PhoneVariant[];
  colors: PhoneColor[];
  highlights: {
    display: string;
    chipset: string;
    camera: string;
    battery: string;
  };
  ratings: PhoneRatings;
  verdict: LocalizedText;
  pros: LocalizedText[];
  cons: LocalizedText[];
  specs: PhoneSpecs;
}

export interface UserReview {
  id: string;
  phoneId: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  category: '5G & Telecom' | 'Chipsets' | 'Launches' | 'Market BD';
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText[];
  author: string;
  date: LocalizedText;
  readTime: LocalizedText;
  image: string;
}

export interface BuyingGuide {
  id: string;
  topic: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  steps: {
    heading: LocalizedText;
    body: LocalizedText;
  }[];
  readTime: LocalizedText;
  updatedAt: LocalizedText;
}

export interface CatalogFilters {
  query: string;
  brand: string;
  brandGroup: '' | 'bangladeshi' | 'global';
  letter: string;
  minPrice: number | null;
  maxPrice: number | null;
  channel: '' | 'official' | 'unofficial';
  ram: string;
  storage: string;
  network: '' | '4G' | '5G';
  availability: '' | AvailabilityStatus;
  era: '' | PhoneEra;
  category: string;
  sortBy:
    | 'latest'
    | 'year-desc'
    | 'price-asc'
    | 'price-desc'
    | 'rating'
    | 'name-asc'
    | 'name-desc';
}

export interface BulkImportResult {
  phones: Phone[];
  variantCount: number;
  skippedDuplicates: number;
  duplicateIds: string[];
  errors: string[];
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'editor';
  addedBy: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface ImportAuditLogRecord {
  id: string;
  sourceType: 'csv' | 'json';
  importedModelsCount: number;
  importedVariantsCount: number;
  skippedDuplicatesCount: number;
  errorCount: number;
  performedByUid: string;
  createdAtMs?: number;
}
