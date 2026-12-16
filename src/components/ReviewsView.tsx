import React, { useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatBDT, formatNumber } from '../i18n/translations';
import { Phone } from '../types/phone';
import { getPhoneLowestKnownPrice } from '../utils/phonePricing';
import { SmartImage } from './SmartImage';

interface ReviewsViewProps {
  phones: Phone[];
  onSelectPhone: (phoneId: string) => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({ phones, onSelectPhone }) => {
  const { lang, t } = useLanguage();
  const [segment, setSegment] = useState('');

  const segments = [
    { key: '', label: t.reviews.filterAll },
    { key: 'Flagship', label: t.catalog.catFlagship },
    { key: 'Midrange', label: t.catalog.catMidrange },
    { key: 'Gaming', label: t.catalog.catGaming },
    { key: 'Budget', label: t.catalog.catBudget },
  ];

  const sortedPhones = [...phones]
    .filter((p) => (!segment ? true : p.category === segment))
    .sort((a, b) => b.ratings.overall - a.ratings.overall);

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F44]">
              {t.reviews.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              {t.reviews.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {segments.map((item) => (
              <button
                key={item.key || 'all'}
                type="button"
                onClick={() => setSegment(item.key)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  segment === item.key
                    ? 'bg-[#0B1F44] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-500'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {sortedPhones.map((phone) => (
            <article
              key={phone.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:border-blue-300 transition-colors"
            >
              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={() => onSelectPhone(phone.id)}
                  className="block w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 cursor-pointer"
                >
                  <SmartImage
                    src={phone.image}
                    alt={`${phone.brand} ${phone.model}`}
                    fallbackTitle={`${phone.brand} ${phone.model}`}
                    unavailableLabel={t.detail.imageUnavailable}
                    className="w-full h-full object-cover"
                  />
                </button>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-semibold text-blue-700 mb-1">
                  {phone.brand} · {phone.category} ·{' '}
                  {(() => {
                    const price = getPhoneLowestKnownPrice(phone);
                    return price !== null ? formatBDT(price, lang) : t.card.priceNotVerified;
                  })()}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#0B1F44] mb-2">
                  <button
                    type="button"
                    onClick={() => onSelectPhone(phone.id)}
                    className="text-left hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {phone.brand} {phone.model}
                  </button>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {phone.verdict[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPhone(phone.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  <span>{t.reviews.readFullReview}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-3 bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {t.detail.overallScore}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-num text-lg font-bold text-[#0B1F44]">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    {formatNumber(phone.ratings.overall.toFixed(1), lang)}
                  </span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t.detail.scoreDisplay}</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(phone.ratings.display.toFixed(1), lang)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t.detail.scorePerformance}</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(phone.ratings.performance.toFixed(1), lang)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t.detail.scoreCamera}</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(phone.ratings.camera.toFixed(1), lang)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t.detail.scoreBattery}</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(phone.ratings.battery.toFixed(1), lang)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">{t.detail.scoreValue}</dt>
                    <dd className="font-mono-num font-semibold text-slate-800">
                      {formatNumber(phone.ratings.value.toFixed(1), lang)}
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
