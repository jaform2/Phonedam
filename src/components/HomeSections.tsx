import React from 'react';
import { ArrowRight, BookOpen, Newspaper, Scale, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DEMO_GUIDES, DEMO_NEWS } from '../data/editorial';
import { formatBDT, formatNumber } from '../i18n/translations';
import { Phone, ViewRoute } from '../types/phone';
import { getPhoneLowestKnownPrice } from '../utils/phonePricing';
import { PhoneCard } from './PhoneCard';
import { SmartImage } from './SmartImage';

interface HomeSectionsProps {
  phones: Phone[];
  selectedBrand: string;
  compareIds: string[];
  onSelectPhone: (phoneId: string) => void;
  onToggleCompare: (phoneId: string) => void;
  onQuickComparePair: (phoneA: string, phoneB: string) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const HomeSections: React.FC<HomeSectionsProps> = ({
  phones,
  selectedBrand,
  compareIds,
  onSelectPhone,
  onToggleCompare,
  onQuickComparePair,
  onNavigate,
}) => {
  const { lang, t } = useLanguage();

  const displayedPhones = selectedBrand
    ? phones.filter((p) => p.brand === selectedBrand).slice(0, 6)
    : phones.filter((p) => p.isLatest || p.isFeatured).slice(0, 6);

  const topReviewedPhones = [...phones]
    .sort((a, b) => b.ratings.overall - a.ratings.overall)
    .slice(0, 3);

  const spotlightPairs = [
    {
      a: phones.find((p) => p.id === 'samsung-galaxy-a55-5g') ?? phones[0],
      b: phones.find((p) => p.id === 'xiaomi-redmi-note-14-pro') ?? phones[1],
    },
    {
      a: phones.find((p) => p.id === 'samsung-galaxy-s25-ultra') ?? phones[0],
      b: phones.find((p) => p.id === 'apple-iphone-16-pro') ?? phones[1],
    },
  ];

  return (
    <div>
      {/* 1. Latest Mobile Phone Prices in Bangladesh */}
      <section className="py-12 sm:py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F44]">
                {selectedBrand
                  ? `${selectedBrand} — ${t.sections.latestPhones}`
                  : t.sections.latestPhones}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{t.sections.latestPhonesSub}</p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('phones')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 self-start sm:self-auto cursor-pointer"
            >
              <span>{t.sections.viewAllPhones}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {displayedPhones.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedPhones.map((phone) => (
                <PhoneCard
                  key={phone.id}
                  phone={phone}
                  isCompared={compareIds.includes(phone.id)}
                  onSelectPhone={onSelectPhone}
                  onToggleCompare={onToggleCompare}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
              <p className="text-sm font-medium text-slate-600 mb-3">
                {t.catalog.emptyTitle}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('phones')}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                {t.sections.viewAllPhones}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Side-by-Side Comparison Spotlight */}
      <section className="py-12 sm:py-14 bg-[#0B1F44] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {t.sections.compareSpotlight}
              </h2>
              <p className="text-sm sm:text-base text-blue-100/80 mt-1.5 max-w-2xl">
                {t.sections.compareSpotlightSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0B1F44] text-sm font-bold transition-colors self-start lg:self-auto whitespace-nowrap cursor-pointer"
            >
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>{t.sections.openCompareTool}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {spotlightPairs.map((pair, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onQuickComparePair(pair.a.id, pair.b.id)}
                className="group text-left bg-blue-950/70 hover:bg-blue-900/80 border border-blue-800/80 rounded-2xl p-5 sm:p-6 transition-all cursor-pointer"
              >
                <div className="grid grid-cols-11 items-center gap-3">
                  <div className="col-span-5">
                    <p className="text-xs text-blue-300 font-medium">{pair.a.brand}</p>
                    <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                      {pair.a.model}
                    </p>
                    <p className="font-mono-num text-sm font-semibold text-amber-300 mt-1">
                      {(() => {
                        const price = getPhoneLowestKnownPrice(pair.a);
                        return price !== null ? formatBDT(price, lang) : t.card.priceNotVerified;
                      })()}
                    </p>
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <span className="text-xs font-bold text-slate-300">VS</span>
                  </div>

                  <div className="col-span-5 text-right">
                    <p className="text-xs text-blue-300 font-medium">{pair.b.brand}</p>
                    <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                      {pair.b.model}
                    </p>
                    <p className="font-mono-num text-sm font-semibold text-amber-300 mt-1">
                      {(() => {
                        const price = getPhoneLowestKnownPrice(pair.b);
                        return price !== null ? formatBDT(price, lang) : t.card.priceNotVerified;
                      })()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-blue-800/60 flex items-center justify-between text-xs text-blue-200">
                  <span>
                    {pair.a.highlights.chipset} vs {pair.b.highlights.chipset}
                  </span>
                  <span className="font-semibold text-amber-300 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    {t.compare.dockCompareNow}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Phone Reviews & Ratings Preview */}
      <section className="py-12 sm:py-14 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F44]">
                {t.sections.reviewsTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-1">{t.sections.reviewsSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 self-start sm:self-auto cursor-pointer"
            >
              <span>{t.sections.allReviews}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topReviewedPhones.map((phone) => (
              <article
                key={phone.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-blue-700">
                      {phone.brand} · {phone.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[#0B1F44]">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      {formatNumber(phone.ratings.overall.toFixed(1), lang)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F44] mb-2">
                    <button
                      type="button"
                      onClick={() => onSelectPhone(phone.id)}
                      className="text-left hover:text-blue-700 cursor-pointer"
                    >
                      {phone.model}
                    </button>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {phone.verdict[lang]}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-[#0B1F44]">
                    {(() => {
                      const price = getPhoneLowestKnownPrice(phone);
                      return price !== null ? formatBDT(price, lang) : t.card.priceNotVerified;
                    })()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectPhone(phone.id)}
                    className="font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t.card.viewSpecs}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Latest Tech News & Buying Guides Preview */}
      <section className="py-12 sm:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Latest News Column */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1F44] flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-blue-700" aria-hidden="true" />
                    <span>{t.sections.newsTitle}</span>
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{t.sections.newsSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-xs sm:text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
                >
                  {t.sections.allNews}
                </button>
              </div>

              <div className="space-y-4">
                {DEMO_NEWS.slice(0, 3).map((item) => (
                  <article
                    key={item.id}
                    className="group grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors"
                  >
                    <div className="sm:col-span-4 aspect-[16/10] rounded-lg overflow-hidden bg-slate-100">
                      <SmartImage
                        src={item.image}
                        alt={item.title[lang]}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-8 flex flex-col justify-center">
                      <p className="text-xs text-slate-500 mb-1">
                        <span className="font-semibold text-blue-700">{item.category}</span> ·{' '}
                        {item.date[lang]}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0B1F44] mb-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('news')}
                          className="text-left hover:text-blue-700 cursor-pointer"
                        >
                          {item.title[lang]}
                        </button>
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {item.excerpt[lang]}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Buying Guides Column */}
            <div className="lg:col-span-5">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1F44] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-600" aria-hidden="true" />
                    <span>{t.sections.guidesTitle}</span>
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{t.sections.guidesSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('guides')}
                  className="text-xs sm:text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
                >
                  {t.sections.allGuides}
                </button>
              </div>

              <div className="space-y-4">
                {DEMO_GUIDES.map((guide) => (
                  <article
                    key={guide.id}
                    className="p-5 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-colors"
                  >
                    <p className="text-xs text-slate-500 mb-1.5">
                      <span className="font-semibold text-blue-700">{guide.topic[lang]}</span> ·{' '}
                      {guide.readTime[lang]}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#0B1F44] mb-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('guides')}
                        className="text-left hover:text-blue-700 cursor-pointer"
                      >
                        {guide.title[lang]}
                      </button>
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-3">
                      {guide.summary[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('guides')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      <span>{t.newsGuides.readGuide}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
