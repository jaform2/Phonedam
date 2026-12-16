import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Pencil,
  PlusCircle,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatBDT, formatNumber } from '../../i18n/translations';
import { AvailabilityStatus, Phone } from '../../types/phone';
import {
  getPhoneAllAvailabilities,
  getPhoneChannelMinPrice,
  getPhoneLatestVerifiedDate,
} from '../../utils/phonePricing';
import { getPhoneClassification } from './AdminOverviewTab';

interface AdminManagePhonesTabProps {
  phones: Phone[];
  deletedDemoPhones: Phone[];
  firestoreIds: ReadonlySet<string>;
  onAddNewPhone: () => void;
  onEditPhone: (phone: Phone) => void;
  onDeletePhone: (phone: Phone) => Promise<void>;
  onRestoreDemoPhone: (phoneId: string) => Promise<void>;
}

export const AdminManagePhonesTab: React.FC<AdminManagePhonesTabProps> = ({
  phones,
  deletedDemoPhones,
  firestoreIds,
  onAddNewPhone,
  onEditPhone,
  onDeletePhone,
  onRestoreDemoPhone,
}) => {
  const { lang, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'' | AvailabilityStatus>('');
  const [originFilter, setOriginFilter] = useState<'' | 'verified' | 'sample_demo' | 'unverified'>('');
  const [pendingDelete, setPendingDelete] = useState<Phone | null>(null);
  const [deleting, setDeleting] = useState(false);

  const brands = useMemo(() => {
    const set = new Set<string>();
    for (const p of phones) set.add(p.brand);
    return Array.from(set).sort();
  }, [phones]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return phones.filter((phone) => {
      if (q) {
        const modelNos = phone.variants.map((v) => v.modelNumber).join(' ');
        const hay = `${phone.brand} ${phone.model} ${modelNos}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (brandFilter && phone.brand !== brandFilter) return false;
      if (availabilityFilter) {
        const statuses = getPhoneAllAvailabilities(phone);
        if (!statuses.has(availabilityFilter)) return false;
      }
      if (originFilter && getPhoneClassification(phone) !== originFilter) {
        return false;
      }
      return true;
    });
  }, [phones, searchQuery, brandFilter, availabilityFilter, originFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await onDeletePhone(pendingDelete);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const renderOriginBadge = (phone: Phone) => {
    const origin = getPhoneClassification(phone);
    if (origin === 'verified') {
      return (
        <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
          {t.admin.manage.originVerified}
        </span>
      );
    }
    if (origin === 'sample_demo') {
      return (
        <span className="inline-block text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
          {t.admin.manage.originDemo}
        </span>
      );
    }
    return (
      <span className="inline-block text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
        {t.admin.manage.originUnverified}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header + Add CTA */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B1F44]">
              {t.admin.manage.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {t.admin.manage.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddNewPhone}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0B1F44] hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>{t.admin.manage.addNewBtn}</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.admin.manage.searchPlaceholder}
              aria-label={t.admin.manage.searchPlaceholder}
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label={t.admin.manage.filterBrand}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 font-medium cursor-pointer"
            >
              <option value="">{t.admin.manage.filterBrand}</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as '' | AvailabilityStatus)
              }
              aria-label={t.admin.manage.filterStatus}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 font-medium cursor-pointer"
            >
              <option value="">{t.admin.manage.filterStatus}</option>
              <option value="Available">{t.card.statusAvailable}</option>
              <option value="Out of stock">{t.card.statusOutOfStock}</option>
              <option value="Discontinued">{t.card.statusDiscontinued}</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={originFilter}
              onChange={(e) =>
                setOriginFilter(
                  e.target.value as '' | 'verified' | 'sample_demo' | 'unverified'
                )
              }
              aria-label={t.admin.manage.filterOrigin}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 font-medium cursor-pointer"
            >
              <option value="">{t.admin.manage.filterOrigin}</option>
              <option value="verified">{t.admin.manage.originVerified}</option>
              <option value="sample_demo">{t.admin.manage.originDemo}</option>
              <option value="unverified">{t.admin.manage.originUnverified}</option>
            </select>
          </div>
        </div>

        {/* Hidden built-in demo phones banner with quick restore */}
        {deletedDemoPhones.length > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
            <span className="font-medium">
              {t.admin.manage.hiddenDemoNotice.replace(
                '{count}',
                formatNumber(deletedDemoPhones.length, lang)
              )}
            </span>
            <div className="flex flex-wrap gap-2">
              {deletedDemoPhones.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => void onRestoreDemoPhone(d.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-amber-300 hover:border-blue-600 text-[#0B1F44] font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {t.admin.manage.restoreDemoBtn}: {d.model}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results: Mobile Card List (Android responsive) + Desktop Table */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          {t.admin.manage.emptyState}
        </div>
      ) : (
        <>
          {/* Mobile / Android View */}
          <div className="md:hidden space-y-3">
            {filtered.map((phone) => {
              const offPrice = getPhoneChannelMinPrice(phone, 'official');
              const unoffPrice = getPhoneChannelMinPrice(phone, 'unofficial');
              const isInDb = firestoreIds.has(phone.id);

              return (
                <div
                  key={phone.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-blue-700">
                        {phone.brand} · {phone.networkType}
                        {isInDb ? ' · DB' : ''}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0B1F44] truncate">
                        {phone.model}
                      </h3>
                    </div>
                    {renderOriginBadge(phone)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
                    <div className="p-2 rounded-lg bg-slate-50">
                      <p className="text-slate-500 text-[11px]">{t.admin.manage.colOfficial}</p>
                      <p className="font-bold text-[#0B1F44]">
                        {offPrice !== null ? formatBDT(offPrice, lang) : t.card.priceNotVerified}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50">
                      <p className="text-slate-500 text-[11px]">{t.admin.manage.colUnofficial}</p>
                      <p className="font-bold text-[#0B1F44]">
                        {unoffPrice !== null
                          ? formatBDT(unoffPrice, lang)
                          : t.card.priceNotVerified}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500 font-mono-num">
                      {formatNumber(phone.variants.length, lang)} {t.admin.manage.colVariants}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditPhone(phone)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 text-xs font-semibold text-[#0B1F44] hover:border-blue-600 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.manage.editBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(phone)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.manage.deleteBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-4">{t.admin.manage.colModel}</th>
                    <th className="py-3.5 px-4">{t.admin.manage.colOfficial}</th>
                    <th className="py-3.5 px-4">{t.admin.manage.colUnofficial}</th>
                    <th className="py-3.5 px-4">{t.admin.manage.colVariants}</th>
                    <th className="py-3.5 px-4">{t.admin.manage.colUpdated}</th>
                    <th className="py-3.5 px-4 text-right">{t.admin.manage.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((phone) => {
                    const offPrice = getPhoneChannelMinPrice(phone, 'official');
                    const unoffPrice = getPhoneChannelMinPrice(phone, 'unofficial');
                    const verifiedDate = getPhoneLatestVerifiedDate(phone) || '—';
                    const isInDb = firestoreIds.has(phone.id);

                    return (
                      <tr key={phone.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-[#0B1F44]">
                              {phone.brand} {phone.model}
                            </span>
                            <div className="flex items-center gap-2">
                              {renderOriginBadge(phone)}
                              {isInDb && (
                                <span className="text-[10px] font-mono-num font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                  Firestore
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono-num text-xs font-semibold text-[#0B1F44]">
                          {offPrice !== null
                            ? formatBDT(offPrice, lang)
                            : t.card.priceNotVerified}
                        </td>
                        <td className="py-3.5 px-4 font-mono-num text-xs font-semibold text-slate-700">
                          {unoffPrice !== null
                            ? formatBDT(unoffPrice, lang)
                            : t.card.priceNotVerified}
                        </td>
                        <td className="py-3.5 px-4 font-mono-num text-xs text-slate-600">
                          {formatNumber(phone.variants.length, lang)}
                        </td>
                        <td className="py-3.5 px-4 font-mono-num text-xs text-slate-500">
                          {verifiedDate}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onEditPhone(phone)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-600 text-xs font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.admin.manage.editBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(phone)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.admin.manage.deleteBtn}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1F44]">
                  {t.admin.manage.confirmDeleteTitle}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {t.admin.manage.confirmDeleteDesc.replace(
                    '{name}',
                    `${pendingDelete.brand} ${pendingDelete.model}`
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 min-h-[42px] rounded-lg border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {t.admin.manage.cancelBtn}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 min-h-[42px] rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {deleting ? t.admin.manage.savingNotice : t.admin.manage.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
