import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BRAND_DIRECTORY, getBrandOrigin } from '../data/brands';
import { formatNumber } from '../i18n/translations';
import { Phone } from '../types/phone';

interface BrandStripProps {
  phones: Phone[];
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
  onOpenCatalogForBrand?: (brand: string) => void;
}

export const BrandStrip: React.FC<BrandStripProps> = ({
  phones,
  selectedBrand,
  onSelectBrand,
  onOpenCatalogForBrand,
}) => {
  const { lang, t } = useLanguage();
  const [originFilter, setOriginFilter] = useState<'all' | 'bangladeshi' | 'global'>('all');

  const { brandCounts, allBrandNames } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const entry of BRAND_DIRECTORY) {
      counts[entry.name] = 0;
    }
    for (const p of phones) {
      counts[p.brand] = (counts[p.brand] ?? 0) + 1;
    }
    return {
      brandCounts: counts,
      allBrandNames: Object.keys(counts),
    };
  }, [phones]);

  const visibleBrands = useMemo(() => {
    return allBrandNames.filter((brand) => {
      if (originFilter === 'all') return true;
      return getBrandOrigin(brand) === originFilter;
    });
  }, [allBrandNames, originFilter]);

  return (
    <section className="py-10 sm:py-12 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B1F44]">
              {t.sections.popularBrands}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.sections.popularBrandsSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: t.sections.allBrands },
                { key: 'bangladeshi', label: t.sections.bangladeshiBrands },
                { key: 'global', label: t.sections.globalBrands },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setOriginFilter(tab.key)}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  originFilter === tab.key
                    ? 'bg-[#0B1F44] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {selectedBrand && (
              <button
                type="button"
                onClick={() => onSelectBrand('')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-4 ml-1 cursor-pointer"
              >
                {t.sections.allBrands}
              </button>
            )}

            {selectedBrand && onOpenCatalogForBrand && (
              <button
                type="button"
                onClick={() => onOpenCatalogForBrand(selectedBrand)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 ml-2 cursor-pointer"
              >
                <span>{t.sections.browseFullCatalog}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
          {visibleBrands.map((brand) => {
            const count = brandCounts[brand] || 0;
            const isSelected = selectedBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onSelectBrand(brand)}
                className={`group px-2.5 py-2.5 min-h-[54px] rounded-xl border text-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-[#0B1F44] border-[#0B1F44] text-white shadow-sm'
                    : count > 0
                      ? 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-[#0B1F44]'
                      : 'bg-white/70 border-slate-200/80 hover:border-blue-300 text-slate-600'
                }`}
              >
                <span className="block font-display text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap truncate">
                  {brand}
                </span>
                <span
                  className={`block font-mono-num text-[11px] mt-0.5 ${
                    isSelected ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  {formatNumber(count, lang)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
