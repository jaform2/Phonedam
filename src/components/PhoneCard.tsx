import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Scale, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatBDT, formatNumber } from '../i18n/translations';
import { AvailabilityStatus, Phone, PhoneEra, PriceRecord } from '../types/phone';
import { getPhoneEra, getPhoneReleaseYear } from '../utils/catalogIndex';
import {
  formatVerificationDate,
  getPhoneChannelRecord,
  isVerifiedOrSamplePriced,
} from '../utils/phonePricing';
import { SmartImage } from './SmartImage';

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

interface PhoneCardProps {
  phone: Phone;
  isCompared: boolean;
  onSelectPhone: (phoneId: string) => void;
  onToggleCompare: (phoneId: string) => void;
}

export const PhoneCard: React.FC<PhoneCardProps> = ({
  phone,
  isCompared,
  onSelectPhone,
  onToggleCompare,
}) => {
  const { lang, t } = useLanguage();
  const availableColors = phone.colors.filter((c) => Boolean(c.image));
  const [selectedColorId, setSelectedColorId] = useState<string>(
    availableColors[0]?.id ?? ''
  );

  useEffect(() => {
    const nextColors = phone.colors.filter((c) => Boolean(c.image));
    setSelectedColorId(nextColors[0]?.id ?? '');
  }, [phone.id, phone.colors]);

  const activeColor =
    availableColors.find((c) => c.id === selectedColorId) ?? availableColors[0];
  const activeImageSrc = activeColor?.image || phone.image || '';
  const activeImageAlt = activeColor
    ? `${phone.brand} ${phone.model} - ${activeColor.name[lang]}`
    : `${phone.brand} ${phone.model}`;

  const officialRecord = getPhoneChannelRecord(phone, 'official');
  const unofficialRecord = getPhoneChannelRecord(phone, 'unofficial');

  const formatStatus = (status?: AvailabilityStatus) => {
    if (status === 'Out of stock') return t.card.statusOutOfStock;
    if (status === 'Discontinued') return t.card.statusDiscontinued;
    return t.card.statusAvailable;
  };

  const renderChannelPrice = (record: PriceRecord | null) => {
    if (!record || !isVerifiedOrSamplePriced(record) || record.currentPriceBDT === null) {
      return (
        <span className="text-xs font-semibold text-slate-500">
          {t.card.priceNotVerified}
        </span>
      );
    }
    return (
      <span className="font-mono-num text-base font-bold text-[#0B1F44] tracking-tight">
        {formatBDT(record.currentPriceBDT, lang)}
      </span>
    );
  };

  const launchPriceValue =
    officialRecord?.launchPriceBDT ?? unofficialRecord?.launchPriceBDT ?? null;
  const lastVerifiedDate =
    officialRecord?.lastVerifiedDate ?? unofficialRecord?.lastVerifiedDate ?? null;
  const primaryVariant = phone.variants[0];
  const releaseYear = getPhoneReleaseYear(phone);
  const era = getPhoneEra(phone);

  const formatEra = (val: PhoneEra) => {
    if (val === 'New Release') return t.card.eraNewRelease;
    if (val === 'Classic / Old') return t.card.eraClassicOld;
    if (val === 'Discontinued') return t.card.eraDiscontinued;
    return t.card.eraCurrent;
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300">
      {/* Studio Image Lead (4:3 uniform frame) */}
      <button
        type="button"
        onClick={() => onSelectPhone(phone.id)}
        className="relative aspect-[4/3] w-full bg-slate-50 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700"
      >
        <SmartImage
          src={activeImageSrc}
          alt={activeImageAlt}
          fallbackTitle={`${phone.brand} ${phone.model}`}
          unavailableLabel={t.detail.imageUnavailable}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Quiet Unboxed Metadata Kicker (No Pill Sandwiches) */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
          <span className="truncate font-medium text-blue-700">
            {phone.brand} · {phone.category} · {phone.networkType}
            {releaseYear ? ` · ${formatNumber(releaseYear, lang)}` : ''}
          </span>
          <span className="inline-flex items-center gap-1 font-mono-num text-slate-700 font-semibold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
            {formatNumber(phone.ratings.overall.toFixed(1), lang)}
          </span>
        </div>

        {/* Phone Title */}
        <h3 className="font-display text-lg font-semibold text-[#0B1F44] leading-snug mb-2">
          <button
            type="button"
            onClick={() => onSelectPhone(phone.id)}
            className="text-left hover:text-blue-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {phone.model}
          </button>
        </h3>

        {/* Key Specs Summary */}
        <dl className="text-xs text-slate-600 space-y-1 mb-3 flex-1">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1">
            <dt className="text-slate-400 shrink-0">{t.detail.displayLabel}</dt>
            <dd className="text-right font-medium text-slate-700 truncate">{phone.highlights.display}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1">
            <dt className="text-slate-400 shrink-0">{t.detail.chipsetLabel}</dt>
            <dd className="text-right font-medium text-slate-700 truncate">{phone.highlights.chipset}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-slate-400 shrink-0">{t.detail.batteryLabel}</dt>
            <dd className="text-right font-medium text-slate-700 truncate">{phone.highlights.battery}</dd>
          </div>
        </dl>

        {/* Color Selector Row (only rendered when colors with matching images exist) */}
        {availableColors.length > 0 && (
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
            <span className="text-[11px] font-medium text-slate-600 truncate">
              {activeColor?.name[lang]}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {availableColors.map((color) => {
                const isSelected = activeColor?.id === color.id;
                const light = isLightColor(color.hex);
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColorId(color.id)}
                    aria-label={`${phone.model} - ${color.name[lang]}`}
                    aria-pressed={isSelected}
                    title={color.name[lang]}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'border-blue-700 ring-2 ring-blue-700/30 scale-110'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {isSelected && (
                      <Check
                        className={`w-3 h-3 ${light ? 'text-[#0B1F44]' : 'text-white'}`}
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Separate Official & Unofficial Bangladesh Prices */}
        <div className="grid grid-cols-2 gap-2.5 pb-2.5 mb-2.5 border-b border-slate-100">
          <div className="bg-blue-50/60 rounded-lg p-2">
            <p className="text-[11px] font-medium text-blue-900 truncate">
              {t.card.officialShort}
            </p>
            <div className="mt-0.5 truncate">{renderChannelPrice(officialRecord)}</div>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">
              {formatStatus(officialRecord?.status)}
            </p>
          </div>
          <div className="bg-slate-50 rounded-lg p-2">
            <p className="text-[11px] font-medium text-slate-600 truncate">
              {t.card.unofficialShort}
            </p>
            <div className="mt-0.5 truncate">{renderChannelPrice(unofficialRecord)}</div>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">
              {formatStatus(unofficialRecord?.status)}
            </p>
          </div>
        </div>

        {/* Launch Price + Era + Verification Date */}
        <div className="text-[11px] text-slate-500 mb-3.5 space-y-0.5 font-mono-num">
          <p className="truncate">
            {primaryVariant ? `${primaryVariant.ram}/${primaryVariant.storage} · ` : ''}
            {t.card.launchLabel}:{' '}
            {launchPriceValue ? formatBDT(launchPriceValue, lang) : t.card.priceNotVerified}
          </p>
          <p className="truncate">
            {t.card.verifiedLabel}: {formatVerificationDate(lastVerifiedDate, lang)}
            {' · '}
            {formatEra(era)}
            {' · '}
            {phone.dataOrigin === 'verified'
              ? t.admin.manage.originVerified
              : phone.specVerificationState === 'unverified' || phone.dataOrigin === 'unverified'
                ? t.card.specsUnverified
                : t.card.sampleNote}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onSelectPhone(phone.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[42px] rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <span>{t.card.viewSpecs}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(phone.id)}
            aria-pressed={isCompared}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[42px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              isCompared
                ? 'bg-amber-400 border-amber-500 text-[#0B1F44]'
                : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-700'
            }`}
          >
            {isCompared ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isCompared ? t.card.addedToCompare : t.card.compare}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
