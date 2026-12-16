import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BRANDS, IMG_HERO_LINEUP } from '../data/phones';
import { formatBDT, formatNumber } from '../i18n/translations';
import { Phone, ViewRoute } from '../types/phone';
import { getPhoneLowestKnownPrice } from '../utils/phonePricing';
import { SmartImage } from './SmartImage';

interface HeroSectionProps {
  phones: Phone[];
  onSearchSubmit: (query: string) => void;
  onQuickBudget: (minPrice: number | null, maxPrice: number | null) => void;
  onSelectPhone: (phoneId: string) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  phones,
  onSearchSubmit,
  onQuickBudget,
  onSelectPhone,
  onNavigate,
}) => {
  const { lang, t } = useLanguage();
  const [searchInput, setSearchInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return [];
    return phones
      .filter(
        (p) =>
          p.model.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.highlights.chipset.toLowerCase().includes(q) ||
          p.variants.some((v) => v.modelNumber.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [phones, searchInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    onSearchSubmit(searchInput.trim());
  };

  return (
    <section className="bg-white border-b border-slate-200">
      {/* Slim Demo Data Notice */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 text-center">
        <p className="max-w-7xl mx-auto text-xs text-blue-900 font-medium">
          {t.demoBanner}
        </p>
      </div>

      {/* Main Split Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline + Live Search + Quick Budgets */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-blue-700 mb-3 tracking-wide">
              {t.hero.kicker}
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#0B1F44] leading-[1.15] tracking-tight text-balance mb-4">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-6">
              {t.hero.subheadline}
            </p>

            {/* Live Search Bar with Instant Dropdown */}
            <div className="relative max-w-2xl mb-5">
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setTimeout(() => setIsFocused(false), 180)}
                    placeholder={t.hero.searchPlaceholder}
                    aria-label={t.hero.searchPlaceholder}
                    className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm sm:text-base placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B1F44] font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  {t.hero.searchButton}
                </button>
              </form>

              {/* Live Search Suggestions Dropdown */}
              {isFocused && searchInput.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-[54px] z-30 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                  {suggestions.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {suggestions.map((phone) => {
                        const lowestPrice = getPhoneLowestKnownPrice(phone);
                        return (
                          <button
                            key={phone.id}
                            type="button"
                            onMouseDown={() => onSelectPhone(phone.id)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-blue-50/70 text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <SmartImage
                                src={phone.image}
                                alt={`${phone.brand} ${phone.model}`}
                                fallbackTitle={phone.model}
                                className="w-11 h-9 rounded-md object-cover bg-slate-100 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#0B1F44] truncate">
                                  {phone.model}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {phone.brand} · {phone.highlights.chipset}
                                </p>
                              </div>
                            </div>
                            <span className="font-mono-num text-sm font-bold text-blue-700 shrink-0">
                              {lowestPrice !== null
                                ? formatBDT(lowestPrice, lang)
                                : t.card.priceNotVerified}
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onMouseDown={() => onSearchSubmit(searchInput.trim())}
                        className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-blue-700 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>{t.hero.viewAllResults}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="px-4 py-3 text-sm text-slate-500">
                      {t.hero.noSearchMatches}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Quick Budget Shortcuts */}
            <div className="mb-7">
              <p className="text-xs font-medium text-slate-500 mb-2">
                {t.hero.quickBudgetsLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onQuickBudget(null, 20000)}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-800 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.budgetUnder20k}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickBudget(20000, 40000)}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-800 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.budget20to40k}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickBudget(40000, 80000)}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-800 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.budget40to80k}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickBudget(80000, null)}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-800 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.budgetFlagship}
                </button>
              </div>
            </div>

            {/* Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('phones')}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B1F44] hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.browseAll}</span>
                <ArrowRight className="w-4 h-4 text-amber-300" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('compare')}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 hover:border-blue-600 text-slate-700 hover:text-blue-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.compareCta}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Studio Flagship Lineup Visual */}
          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden bg-[#0B1F44] border border-slate-200">
              <SmartImage
                src={IMG_HERO_LINEUP}
                alt="Flagship smartphone lineup showcase"
                fallbackTitle="PhoneDam BD Showcase"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-Column Summary Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B1F44]">
              {formatNumber(phones.length, lang)}+
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.stats.modelsLabel}</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#0B1F44]">
              {formatNumber(BRANDS.length, lang)}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.stats.brandsLabel}</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-blue-700">
              {t.stats.specsValue}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.stats.specsLabel}</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-amber-600">
              {t.stats.currencyValue}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.stats.currencyLabel}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
