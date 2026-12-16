import React, { useEffect, useMemo, useState } from 'react';
import { Star, Trash2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatBDT, formatNumber } from '../i18n/translations';
import { Phone } from '../types/phone';
import {
  findMatchingVariant,
  formatVerificationDate,
  getEffectiveChannelPrice,
  getPhoneLowestKnownPrice,
  getUniqueRamStorageConfigs,
} from '../utils/phonePricing';
import { SmartImage } from './SmartImage';

interface CompareViewProps {
  allPhones: Phone[];
  compareIds: string[];
  onSetSlotPhone: (slotIndex: number, phoneId: string) => void;
  onRemoveSlot: (phoneId: string) => void;
  onClearAll: () => void;
  onSelectPhone: (phoneId: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  allPhones,
  compareIds,
  onSetSlotPhone,
  onRemoveSlot,
  onClearAll,
  onSelectPhone,
}) => {
  const { lang, t } = useLanguage();
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const slots = [0, 1, 2];
  const selectedPhones = slots.map((idx) =>
    compareIds[idx] ? allPhones.find((p) => p.id === compareIds[idx]) ?? null : null
  );
  const activePhones = selectedPhones.filter((p): p is Phone => p !== null);

  // Collect all RAM/Storage configurations across active phones, prioritizing shared ones first
  const availableTierConfigs = useMemo(() => {
    const countMap = new Map<string, { key: string; ram: string; storage: string; count: number }>();
    for (const phone of activePhones) {
      const configs = getUniqueRamStorageConfigs(phone);
      for (const cfg of configs) {
        const existing = countMap.get(cfg.key);
        if (existing) {
          existing.count += 1;
        } else {
          countMap.set(cfg.key, { ...cfg, count: 1 });
        }
      }
    }
    return Array.from(countMap.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return parseInt(a.ram, 10) - parseInt(b.ram, 10) || parseInt(a.storage, 10) - parseInt(b.storage, 10);
    });
  }, [activePhones]);

  const [selectedTierKey, setSelectedTierKey] = useState<string>('');

  useEffect(() => {
    if (availableTierConfigs.length === 0) {
      setSelectedTierKey('');
      return;
    }
    if (!availableTierConfigs.some((c) => c.key === selectedTierKey)) {
      setSelectedTierKey(availableTierConfigs[0].key);
    }
  }, [availableTierConfigs, selectedTierKey]);

  const activeTier =
    availableTierConfigs.find((c) => c.key === selectedTierKey) ?? availableTierConfigs[0] ?? null;

  const getMatchedVariantForPhone = (phone: Phone) => {
    if (!activeTier) return undefined;
    return findMatchingVariant(phone, activeTier.ram, activeTier.storage);
  };

  const specRows: { key: string; label: string; getValue: (p: Phone) => string }[] = [
    {
      key: 'matchedVariant',
      label: t.compare.priceRow,
      getValue: (p) => {
        const v = getMatchedVariantForPhone(p);
        if (!v) return t.compare.noMatchingVariant;
        return `${v.ram} / ${v.storage} (${t.detail.modelNumberLabel} ${v.modelNumber})`;
      },
    },
    {
      key: 'officialPrice',
      label: t.compare.officialPriceRow,
      getValue: (p) => {
        const v = getMatchedVariantForPhone(p);
        if (!v) return t.compare.noMatchingVariant;
        const price = getEffectiveChannelPrice(v.official);
        return price !== null ? formatBDT(price, lang) : t.detail.priceNotVerified;
      },
    },
    {
      key: 'unofficialPrice',
      label: t.compare.unofficialPriceRow,
      getValue: (p) => {
        const v = getMatchedVariantForPhone(p);
        if (!v) return t.compare.noMatchingVariant;
        const price = getEffectiveChannelPrice(v.unofficial);
        return price !== null ? formatBDT(price, lang) : t.detail.priceNotVerified;
      },
    },
    {
      key: 'launchPrice',
      label: t.compare.launchPriceRow,
      getValue: (p) => {
        const v = getMatchedVariantForPhone(p);
        if (!v) return t.compare.noMatchingVariant;
        const launch = v.official.launchPriceBDT ?? v.unofficial.launchPriceBDT;
        return launch !== null ? formatBDT(launch, lang) : t.detail.priceNotVerified;
      },
    },
    {
      key: 'verifiedDate',
      label: t.compare.verifiedDateRow,
      getValue: (p) => {
        const v = getMatchedVariantForPhone(p);
        if (!v) return t.compare.noMatchingVariant;
        const date = v.official.lastVerifiedDate ?? v.unofficial.lastVerifiedDate;
        return formatVerificationDate(date, lang);
      },
    },
    {
      key: 'rating',
      label: t.compare.ratingRow,
      getValue: (p) => `${formatNumber(p.ratings.overall.toFixed(1), lang)} ${t.card.ratingOutOf5}`,
    },
    {
      key: 'category',
      label: t.compare.categoryRow,
      getValue: (p) => p.category,
    },
    {
      key: 'display',
      label: t.compare.specRows.display,
      getValue: (p) => `${p.specs.displaySize} · ${p.specs.displayType[lang]}`,
    },
    {
      key: 'refreshRate',
      label: t.compare.specRows.refreshRate,
      getValue: (p) => p.specs.refreshRate,
    },
    {
      key: 'chipset',
      label: t.compare.specRows.chipset,
      getValue: (p) => p.specs.chipset,
    },
    {
      key: 'os',
      label: t.compare.specRows.os,
      getValue: (p) => p.specs.os[lang],
    },
    {
      key: 'storage',
      label: t.compare.specRows.storage,
      getValue: (p) => p.specs.internalStorage,
    },
    {
      key: 'mainCamera',
      label: t.compare.specRows.mainCamera,
      getValue: (p) => p.specs.mainCamera[lang],
    },
    {
      key: 'selfieCamera',
      label: t.compare.specRows.selfieCamera,
      getValue: (p) => p.specs.selfieCamera[lang],
    },
    {
      key: 'battery',
      label: t.compare.specRows.battery,
      getValue: (p) => p.specs.batteryCapacity,
    },
    {
      key: 'charging',
      label: t.compare.specRows.charging,
      getValue: (p) => p.specs.charging[lang],
    },
    {
      key: 'build',
      label: t.compare.specRows.build,
      getValue: (p) => `${p.specs.waterResistance[lang]} · ${p.specs.weight}`,
    },
    {
      key: 'network',
      label: t.compare.specRows.network,
      getValue: (p) => p.specs.network[lang],
    },
    {
      key: 'jack35mm',
      label: t.compare.specRows.jack35mm,
      getValue: (p) => p.specs.jack35mm[lang],
    },
  ];

  const visibleRows = specRows.filter((row) => {
    if (!onlyDifferences || activePhones.length < 2) return true;
    const values = activePhones.map((p) => row.getValue(p));
    return new Set(values).size > 1;
  });

  const isPriceNumericRow = (key: string) =>
    key === 'officialPrice' ||
    key === 'unofficialPrice' ||
    key === 'launchPrice' ||
    key === 'rating';

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F44]">
              {t.compare.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              {t.compare.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOnlyDifferences((prev) => !prev)}
              aria-pressed={onlyDifferences}
              className={`px-4 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                onlyDifferences
                  ? 'bg-amber-400 border-amber-500 text-[#0B1F44]'
                  : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600'
              }`}
            >
              {t.compare.highlightDiffs}
            </button>
            {activePhones.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.compare.clearAll}</span>
              </button>
            )}
          </div>
        </div>

        {/* 3-Slot Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {slots.map((slotIdx) => {
            const phone = selectedPhones[slotIdx];
            const lowestPrice = phone ? getPhoneLowestKnownPrice(phone) : null;
            return (
              <div
                key={slotIdx}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-blue-700">
                    {t.compare.slotLabel} {formatNumber(slotIdx + 1, lang)}
                  </span>
                  {phone && (
                    <button
                      type="button"
                      onClick={() => onRemoveSlot(phone.id)}
                      aria-label={t.compare.removeSlot}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t.compare.removeSlot}</span>
                    </button>
                  )}
                </div>

                <select
                  value={phone?.id ?? ''}
                  onChange={(e) => onSetSlotPhone(slotIdx, e.target.value)}
                  aria-label={`${t.compare.slotLabel} ${slotIdx + 1}`}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 mb-4 focus:border-blue-700 focus:outline-none cursor-pointer"
                >
                  <option value="">{t.compare.selectPhone}</option>
                  {allPhones.map((p) => {
                    const pMin = getPhoneLowestKnownPrice(p);
                    const priceText =
                      pMin !== null ? formatBDT(pMin, lang) : t.card.priceNotVerified;
                    return (
                      <option key={p.id} value={p.id}>
                        {p.brand} {p.model} ({priceText})
                      </option>
                    );
                  })}
                </select>

                {phone ? (
                  <button
                    type="button"
                    onClick={() => onSelectPhone(phone.id)}
                    className="flex items-center gap-3.5 text-left group cursor-pointer"
                  >
                    <SmartImage
                      src={phone.image}
                      alt={`${phone.brand} ${phone.model}`}
                      fallbackTitle={`${phone.brand} ${phone.model}`}
                      unavailableLabel={t.detail.imageUnavailable}
                      className="w-20 h-16 rounded-lg object-cover bg-slate-50 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B1F44] group-hover:text-blue-700 truncate">
                        {phone.brand} {phone.model}
                      </p>
                      <p className="font-mono-num text-sm font-bold text-blue-700 mt-0.5">
                        {lowestPrice !== null
                          ? formatBDT(lowestPrice, lang)
                          : t.card.priceNotVerified}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 mt-0.5 font-mono-num">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        {formatNumber(phone.ratings.overall.toFixed(1), lang)}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="h-16 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                    {t.compare.selectPhone}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Exact RAM & Storage Variant Tier Matcher */}
        {activePhones.length >= 2 && availableTierConfigs.length > 0 && (
          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[#0B1F44]">
              {t.compare.variantMatchLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {availableTierConfigs.map((cfg) => {
                const isSelected = activeTier?.key === cfg.key;
                return (
                  <button
                    key={cfg.key}
                    type="button"
                    onClick={() => setSelectedTierKey(cfg.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono-num font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
                        : 'bg-white border-blue-200 text-[#0B1F44] hover:border-blue-600'
                    }`}
                  >
                    {cfg.ram} / {cfg.storage}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Comparison Table */}
        {activePhones.length >= 2 ? (
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#0B1F44] text-white">
                    <th className="py-3.5 px-5 text-xs font-semibold w-52">
                      {t.detail.fullSpecsTitle}
                    </th>
                    {activePhones.map((phone) => (
                      <th key={phone.id} className="py-3.5 px-5 text-sm font-bold">
                        {phone.brand} {phone.model}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {visibleRows.map((row) => {
                    const vals = activePhones.map((p) => row.getValue(p));
                    const isDiff = new Set(vals).size > 1;
                    return (
                      <tr
                        key={row.key}
                        className={isDiff ? 'bg-blue-50/35' : 'bg-white'}
                      >
                        <th className="py-3.5 px-5 font-semibold text-slate-600 align-top">
                          {row.label}
                        </th>
                        {activePhones.map((phone) => {
                          const cellValue = row.getValue(phone);
                          const isMissingOrUnverified =
                            cellValue === t.compare.noMatchingVariant ||
                            cellValue === t.detail.priceNotVerified;
                          return (
                            <td
                              key={phone.id}
                              className={`py-3.5 px-5 align-top ${
                                isMissingOrUnverified
                                  ? 'text-slate-400 italic text-xs'
                                  : isPriceNumericRow(row.key)
                                    ? 'font-mono-num font-bold text-[#0B1F44]'
                                    : 'text-slate-900'
                              }`}
                            >
                              {cellValue}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
            {t.compare.emptyPrompt}
          </div>
        )}
      </div>
    </section>
  );
};
