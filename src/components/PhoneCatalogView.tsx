import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BRAND_DIRECTORY, getBrandOrigin } from '../data/brands';
import { formatNumber } from '../i18n/translations';
import { AvailabilityStatus, CatalogFilters, Phone, PhoneEra } from '../types/phone';
import {
  ALPHABET_BUCKETS,
  buildPaginationRange,
  getPhoneAlphaBucket,
  getPhoneEra,
  getPhoneReleaseYear,
  paginateList,
} from '../utils/catalogIndex';
import {
  getEffectiveChannelPrice,
  getPhoneAllAvailabilities,
  getPhoneChannelMinPrice,
  getPhoneLowestKnownPrice,
} from '../utils/phonePricing';
import { BulkImportPanel } from './BulkImportPanel';
import { PhoneCard } from './PhoneCard';

interface PhoneCatalogViewProps {
  phones: Phone[];
  filters: CatalogFilters;
  compareIds: string[];
  hasCustomImports: boolean;
  onChangeFilters: (next: CatalogFilters) => void;
  onSelectPhone: (phoneId: string) => void;
  onToggleCompare: (phoneId: string) => void;
  onImportPhones: (phones: Phone[]) => void;
  onResetCatalog: () => void;
}

const PAGE_SIZE_OPTIONS = [12, 24, 48, 96] as const;

function parseCapacitySortValue(val: string): number {
  const upper = val.toUpperCase();
  const num = parseFloat(upper) || 0;
  return upper.includes('TB') ? num * 1024 : num;
}

export const PhoneCatalogView: React.FC<PhoneCatalogViewProps> = ({
  phones,
  filters,
  compareIds,
  hasCustomImports,
  onChangeFilters,
  onSelectPhone,
  onToggleCompare,
  onImportPhones,
  onResetCatalog,
}) => {
  const { lang, t } = useLanguage();
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(24);
  const resultsTopRef = useRef<HTMLDivElement>(null);

  // Compute live model counts per brand across catalog (supports custom imported brands too)
  const { brandCountMap, allBrandNames } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of BRAND_DIRECTORY) {
      counts.set(entry.name, 0);
    }
    for (const p of phones) {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return {
      brandCountMap: counts,
      allBrandNames: Array.from(counts.keys()),
    };
  }, [phones]);

  const displayedBrands = useMemo(() => {
    return allBrandNames.filter((brand) => {
      if (filters.brandGroup && getBrandOrigin(brand) !== filters.brandGroup) {
        return false;
      }
      if (showAllBrands) return true;
      return (brandCountMap.get(brand) ?? 0) > 0 || filters.brand === brand;
    });
  }, [allBrandNames, brandCountMap, filters.brand, filters.brandGroup, showAllBrands]);

  const ramOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of phones) {
      for (const v of p.variants) {
        if (v.ram) set.add(v.ram);
      }
    }
    return Array.from(set).sort(
      (a, b) => parseCapacitySortValue(a) - parseCapacitySortValue(b)
    );
  }, [phones]);

  const storageOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of phones) {
      for (const v of p.variants) {
        if (v.storage) set.add(v.storage);
      }
    }
    return Array.from(set).sort(
      (a, b) => parseCapacitySortValue(a) - parseCapacitySortValue(b)
    );
  }, [phones]);

  // Base filtered subset before alphabetical A-Z bucketing so letter counts stay informative
  const preLetterPhones = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    return phones.filter((phone) => {
      if (q) {
        const modelNumbers = phone.variants.map((v) => v.modelNumber).join(' ');
        const haystack =
          `${phone.brand} ${phone.model} ${phone.highlights.chipset} ${phone.category} ${modelNumbers}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.brandGroup && getBrandOrigin(phone.brand) !== filters.brandGroup) {
        return false;
      }
      if (filters.brand && phone.brand !== filters.brand) return false;
      if (filters.category && phone.category !== filters.category) return false;
      if (filters.network && phone.networkType !== filters.network) return false;
      if (filters.era && getPhoneEra(phone) !== filters.era) return false;

      if (filters.availability) {
        const statuses = getPhoneAllAvailabilities(phone);
        if (!statuses.has(filters.availability)) return false;
      }

      if (filters.channel) {
        const channelMin = getPhoneChannelMinPrice(phone, filters.channel);
        if (channelMin === null) return false;
      }

      if (filters.ram || filters.storage) {
        const matchingVariant = phone.variants.some((v) => {
          if (filters.ram && v.ram !== filters.ram) return false;
          if (filters.storage && v.storage !== filters.storage) return false;
          if (filters.availability) {
            const hasStatus =
              v.official.status === filters.availability ||
              v.unofficial.status === filters.availability;
            if (!hasStatus) return false;
          }
          if (filters.channel) {
            if (getEffectiveChannelPrice(v[filters.channel]) === null) return false;
          }
          return true;
        });
        if (!matchingVariant) return false;
      }

      const effectivePrice = getPhoneLowestKnownPrice(phone, filters.channel);
      if (filters.minPrice !== null) {
        if (effectivePrice === null || effectivePrice < filters.minPrice) return false;
      }
      if (filters.maxPrice !== null) {
        if (effectivePrice === null || effectivePrice > filters.maxPrice) return false;
      }

      return true;
    });
  }, [phones, filters]);

  const letterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of preLetterPhones) {
      const bucket = getPhoneAlphaBucket(p);
      counts[bucket] = (counts[bucket] ?? 0) + 1;
    }
    return counts;
  }, [preLetterPhones]);

  const filteredPhones = useMemo(() => {
    const matched = filters.letter
      ? preLetterPhones.filter((p) => getPhoneAlphaBucket(p) === filters.letter)
      : preLetterPhones;

    return [...matched].sort((a, b) => {
      const priceA = getPhoneLowestKnownPrice(a, filters.channel);
      const priceB = getPhoneLowestKnownPrice(b, filters.channel);

      switch (filters.sortBy) {
        case 'name-asc':
          return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
        case 'name-desc':
          return `${b.brand} ${b.model}`.localeCompare(`${a.brand} ${a.model}`);
        case 'year-desc': {
          const yrA = getPhoneReleaseYear(a) ?? 0;
          const yrB = getPhoneReleaseYear(b) ?? 0;
          return yrB - yrA || b.ratings.overall - a.ratings.overall;
        }
        case 'price-asc': {
          if (priceA === null && priceB === null) return 0;
          if (priceA === null) return 1;
          if (priceB === null) return -1;
          return priceA - priceB;
        }
        case 'price-desc': {
          if (priceA === null && priceB === null) return 0;
          if (priceA === null) return 1;
          if (priceB === null) return -1;
          return priceB - priceA;
        }
        case 'rating':
          return b.ratings.overall - a.ratings.overall;
        case 'latest':
        default: {
          const yrA = getPhoneReleaseYear(a) ?? 0;
          const yrB = getPhoneReleaseYear(b) ?? 0;
          return (
            Number(b.isLatest) - Number(a.isLatest) ||
            yrB - yrA ||
            b.ratings.overall - a.ratings.overall
          );
        }
      }
    });
  }, [preLetterPhones, filters.letter, filters.channel, filters.sortBy]);

  const matchingVariantCount = useMemo(
    () => filteredPhones.reduce((sum, p) => sum + p.variants.length, 0),
    [filteredPhones]
  );

  // Reset to page 1 when filters or page size change
  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  const pagination = useMemo(
    () => paginateList(filteredPhones, page, pageSize),
    [filteredPhones, page, pageSize]
  );

  const pageRange = useMemo(
    () => buildPaginationRange(pagination.page, pagination.totalPages),
    [pagination.page, pagination.totalPages]
  );

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetAll = () => {
    onChangeFilters({
      query: '',
      brand: '',
      brandGroup: '',
      letter: '',
      minPrice: null,
      maxPrice: null,
      channel: '',
      ram: '',
      storage: '',
      network: '',
      availability: '',
      era: '',
      category: '',
      sortBy: 'latest',
    });
  };

  const pricePresets: { label: string; min: number | null; max: number | null }[] = [
    { label: t.catalog.allCategories, min: null, max: null },
    { label: t.hero.budgetUnder20k, min: null, max: 20000 },
    { label: t.hero.budget20to40k, min: 20000, max: 40000 },
    { label: t.hero.budget40to80k, min: 40000, max: 80000 },
    { label: t.hero.budgetFlagship, min: 80000, max: null },
  ];

  const categories = [
    { key: '', label: t.catalog.allCategories },
    { key: 'Flagship', label: t.catalog.catFlagship },
    { key: 'Midrange', label: t.catalog.catMidrange },
    { key: 'Gaming', label: t.catalog.catGaming },
    { key: 'Budget', label: t.catalog.catBudget },
  ];

  const availabilityOptions: { key: '' | AvailabilityStatus; label: string }[] = [
    { key: '', label: t.catalog.allAvailability },
    { key: 'Available', label: t.card.statusAvailable },
    { key: 'Out of stock', label: t.card.statusOutOfStock },
    { key: 'Discontinued', label: t.card.statusDiscontinued },
  ];

  const eraOptions: { key: '' | PhoneEra; label: string }[] = [
    { key: '', label: t.catalog.allEras },
    { key: 'New Release', label: t.card.eraNewRelease },
    { key: 'Current', label: t.card.eraCurrent },
    { key: 'Classic / Old', label: t.card.eraClassicOld },
    { key: 'Discontinued', label: t.card.eraDiscontinued },
  ];

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header + Bulk Import Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F44]">
              {t.catalog.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              {t.catalog.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowImportPanel((prev) => !prev)}
            aria-expanded={showImportPanel}
            className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showImportPanel
                ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
                : 'bg-white border-slate-300 text-[#0B1F44] hover:border-blue-600 hover:text-blue-700'
            }`}
          >
            <Database className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <span>{t.catalog.bulkImportBtn}</span>
          </button>
        </div>

        {/* Collapsible Admin-Ready Bulk CSV / JSON Import Panel */}
        {showImportPanel && (
          <BulkImportPanel
            currentPhones={phones}
            hasCustomImports={hasCustomImports}
            onImportPhones={onImportPhones}
            onResetCatalog={onResetCatalog}
            onClose={() => setShowImportPanel(false)}
          />
        )}

        {/* Filter & Scalable Index Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 mb-8 space-y-5">
          {/* Top Row: Search + Sort + Network + Reset */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filters.query}
                onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
                placeholder={t.catalog.searchPlaceholder}
                aria-label={t.catalog.searchPlaceholder}
                className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    sortBy: e.target.value as CatalogFilters['sortBy'],
                  })
                }
                aria-label={t.catalog.sortBy}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 font-medium focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                <option value="latest">{t.catalog.sortLatest}</option>
                <option value="year-desc">{t.catalog.sortYearDesc}</option>
                <option value="name-asc">{t.catalog.sortNameAsc}</option>
                <option value="name-desc">{t.catalog.sortNameDesc}</option>
                <option value="price-asc">{t.catalog.sortPriceAsc}</option>
                <option value="price-desc">{t.catalog.sortPriceDesc}</option>
                <option value="rating">{t.catalog.sortRating}</option>
              </select>
            </div>

            {/* 4G / 5G Network Selector */}
            <div className="md:col-span-3 flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(
                [
                  { key: '', label: t.catalog.networkAll },
                  { key: '4G', label: t.catalog.network4G },
                  { key: '5G', label: t.catalog.network5G },
                ] as const
              ).map((net) => (
                <button
                  key={net.key || 'all-net'}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, network: net.key })}
                  className={`flex-1 h-9 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    filters.network === net.key
                      ? 'bg-[#0B1F44] text-white'
                      : 'text-slate-700 hover:text-blue-700'
                  }`}
                >
                  {net.label}
                </button>
              ))}
            </div>

            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={resetAll}
                title={t.catalog.resetFilters}
                aria-label={t.catalog.resetFilters}
                className="w-full h-11 px-3 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Channel, RAM, Storage, Availability, Release Era Selects */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {t.catalog.channelFilter}
              </label>
              <select
                value={filters.channel}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    channel: e.target.value as CatalogFilters['channel'],
                  })
                }
                aria-label={t.catalog.channelFilter}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                <option value="">{t.catalog.channelAll}</option>
                <option value="official">{t.catalog.channelOfficial}</option>
                <option value="unofficial">{t.catalog.channelUnofficial}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {t.catalog.ramFilter}
              </label>
              <select
                value={filters.ram}
                onChange={(e) => onChangeFilters({ ...filters, ram: e.target.value })}
                aria-label={t.catalog.ramFilter}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 font-mono-num focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                <option value="">{t.catalog.allOptions}</option>
                {ramOptions.map((ram) => (
                  <option key={ram} value={ram}>
                    {ram}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {t.catalog.storageFilter}
              </label>
              <select
                value={filters.storage}
                onChange={(e) => onChangeFilters({ ...filters, storage: e.target.value })}
                aria-label={t.catalog.storageFilter}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 font-mono-num focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                <option value="">{t.catalog.allOptions}</option>
                {storageOptions.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {t.catalog.availabilityFilter}
              </label>
              <select
                value={filters.availability}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    availability: e.target.value as CatalogFilters['availability'],
                  })
                }
                aria-label={t.catalog.availabilityFilter}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                {availabilityOptions.map((opt) => (
                  <option key={opt.key || 'all-avail'} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {t.catalog.eraFilter}
              </label>
              <select
                value={filters.era}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    era: e.target.value as CatalogFilters['era'],
                  })
                }
                aria-label={t.catalog.eraFilter}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
              >
                {eraOptions.map((opt) => (
                  <option key={opt.key || 'all-eras'} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Brand-Wise Category & Origin Directory */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.catalog.brandFilter}</span>
                </p>
                {(
                  [
                    { key: '', label: t.catalog.brandOriginAll },
                    { key: 'bangladeshi', label: t.catalog.brandOriginBangladeshi },
                    { key: 'global', label: t.catalog.brandOriginGlobal },
                  ] as const
                ).map((grp) => (
                  <button
                    key={grp.key || 'all-origin'}
                    type="button"
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        brandGroup: grp.key,
                        brand:
                          filters.brand &&
                          grp.key &&
                          getBrandOrigin(filters.brand) !== grp.key
                            ? ''
                            : filters.brand,
                      })
                    }
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filters.brandGroup === grp.key
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowAllBrands((prev) => !prev)}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 cursor-pointer"
              >
                {showAllBrands
                  ? t.catalog.showStockedBrandsBtn
                  : t.catalog.showAllBrandsBtn.replace(
                      '{count}',
                      formatNumber(allBrandNames.length, lang)
                    )}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, brand: '' })}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filters.brand === ''
                    ? 'bg-[#0B1F44] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.sections.allBrands}
              </button>
              {displayedBrands.map((brand) => {
                const count = brandCountMap.get(brand) ?? 0;
                const isSelected = filters.brand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        brand: isSelected ? '' : brand,
                      })
                    }
                    className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : count > 0
                          ? 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                          : 'bg-slate-50 text-slate-400 border border-slate-200/80 hover:text-slate-700'
                    }`}
                  >
                    <span>{brand}</span>
                    <span
                      className={`font-mono-num text-[10px] ${
                        isSelected ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {formatNumber(count, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alphabetical Index A-Z / 0-9 */}
          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2">
              {t.catalog.alphabetLabel}
            </p>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, letter: '' })}
                className={`px-2.5 h-8 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  filters.letter === ''
                    ? 'bg-[#0B1F44] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.catalog.allLetters}
              </button>
              {ALPHABET_BUCKETS.map((bucket) => {
                const count = letterCounts[bucket] ?? 0;
                const isSelected = filters.letter === bucket;
                return (
                  <button
                    key={bucket}
                    type="button"
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        letter: isSelected ? '' : bucket,
                      })
                    }
                    className={`min-w-[30px] h-8 px-1.5 rounded-md text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : count > 0
                          ? 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                          : 'bg-slate-50 text-slate-300 hover:text-slate-500'
                    }`}
                    title={count > 0 ? `${bucket}: ${count}` : `${bucket}: 0`}
                  >
                    {bucket}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range & Category Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                {t.catalog.priceBracket}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {pricePresets.map((preset) => {
                  const isActive =
                    filters.minPrice === preset.min && filters.maxPrice === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onChangeFilters({
                          ...filters,
                          minPrice: preset.min,
                          maxPrice: preset.max,
                        })
                      }
                      className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-amber-400 text-[#0B1F44]'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    placeholder={t.catalog.minPrice}
                    value={filters.minPrice ?? ''}
                    onChange={(e) =>
                      onChangeFilters({
                        ...filters,
                        minPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-24 h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-mono-num text-slate-800 focus:border-blue-700 focus:outline-none"
                  />
                  <span className="text-slate-400 text-xs">–</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    placeholder={t.catalog.maxPrice}
                    value={filters.maxPrice ?? ''}
                    onChange={(e) =>
                      onChangeFilters({
                        ...filters,
                        maxPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-24 h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-mono-num text-slate-800 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                {t.catalog.categoryFilter}
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.key || 'all'}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, category: cat.key })}
                    className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filters.category === cat.key
                        ? 'bg-[#0B1F44] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Result Count & Page Size Bar */}
        <div
          ref={resultsTopRef}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 scroll-mt-20"
        >
          <p className="text-sm font-medium text-slate-600 font-mono-num">
            {t.catalog.showingPaginated
              .replace('{start}', formatNumber(pagination.startIndex, lang))
              .replace('{end}', formatNumber(pagination.endIndex, lang))
              .replace('{total}', formatNumber(pagination.totalItems, lang))
              .replace('{variants}', formatNumber(matchingVariantCount, lang))}
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <label htmlFor="catalog-page-size" className="font-semibold">
              {t.catalog.perPageLabel}:
            </label>
            <select
              id="catalog-page-size"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white font-mono-num font-semibold text-slate-800 focus:border-blue-700 focus:outline-none cursor-pointer"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {formatNumber(size, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid or Empty State */}
        {pagination.items.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagination.items.map((phone) => (
                <PhoneCard
                  key={phone.id}
                  phone={phone}
                  isCompared={compareIds.includes(phone.id)}
                  onSelectPhone={onSelectPhone}
                  onToggleCompare={onToggleCompare}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <nav
                aria-label="Catalog pagination"
                className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <p className="text-xs font-mono-num font-medium text-slate-500">
                  {t.catalog.pageOf
                    .replace('{page}', formatNumber(pagination.page, lang))
                    .replace('{totalPages}', formatNumber(pagination.totalPages, lang))}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => handlePageChange(pagination.page - 1)}
                    className="inline-flex items-center gap-1 px-3 h-10 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t.catalog.prevPage}</span>
                  </button>

                  {pageRange.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 text-xs font-mono-num text-slate-400"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handlePageChange(item)}
                        aria-current={item === pagination.page ? 'page' : undefined}
                        className={`min-w-[40px] h-10 px-2.5 rounded-lg text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                          item === pagination.page
                            ? 'bg-[#0B1F44] text-white'
                            : 'border border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-700'
                        }`}
                      >
                        {formatNumber(item, lang)}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => handlePageChange(pagination.page + 1)}
                    className="inline-flex items-center gap-1 px-3 h-10 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-blue-600 hover:text-blue-700 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    <span>{t.catalog.nextPage}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-lg mx-auto">
            <h2 className="font-display text-xl font-bold text-[#0B1F44] mb-2">
              {t.catalog.emptyTitle}
            </h2>
            <p className="text-sm text-slate-600 mb-5">{t.catalog.emptyDesc}</p>
            <button
              type="button"
              onClick={resetAll}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.catalog.resetFilters}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
