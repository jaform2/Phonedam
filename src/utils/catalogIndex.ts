import { Phone, PhoneEra } from '../types/phone';
import { getPhoneAllAvailabilities } from './phonePricing';

export const ALPHABET_BUCKETS = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
  '0-9',
] as const;

export function getPhoneAlphaBucket(phone: Phone): string {
  const firstChar = phone.model.trim().charAt(0).toUpperCase();
  if (firstChar >= 'A' && firstChar <= 'Z') return firstChar;
  if (firstChar >= '0' && firstChar <= '9') return '0-9';
  const brandFirst = phone.brand.trim().charAt(0).toUpperCase();
  if (brandFirst >= 'A' && brandFirst <= 'Z') return brandFirst;
  return '0-9';
}

export function getPhoneReleaseYear(phone: Phone): number | null {
  if (typeof phone.releaseYear === 'number' && phone.releaseYear >= 1995) {
    return phone.releaseYear;
  }
  const match = `${phone.specs.launchDate.en} ${phone.model}`.match(/\b(19\d{2}|20\d{2})\b/);
  if (match) return Number(match[1]);
  return null;
}

export function getPhoneEra(phone: Phone): PhoneEra {
  if (phone.era) return phone.era;
  const statuses = getPhoneAllAvailabilities(phone);
  if (statuses.has('Discontinued') && !statuses.has('Available')) {
    return 'Discontinued';
  }
  const year = getPhoneReleaseYear(phone);
  if (year !== null) {
    if (year >= 2025) return 'New Release';
    if (year <= 2021) return 'Classic / Old';
    return 'Current';
  }
  if (phone.isLatest) return 'New Release';
  return 'Current';
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

export function paginateList<T>(
  list: T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safeSize = Math.max(1, pageSize);
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (page - 1) * safeSize;
  const end = Math.min(start + safeSize, totalItems);

  return {
    items: list.slice(start, end),
    page,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: end,
  };
}

export function buildPaginationRange(
  currentPage: number,
  totalPages: number
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p++) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}
