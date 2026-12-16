import React, { useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Pencil,
  PlusCircle,
  ShieldCheck,
  Smartphone,
  Tag,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatBDT, formatNumber } from '../../i18n/translations';
import { ImportAuditLogRecord, Phone } from '../../types/phone';
import {
  getPhoneChannelMinPrice,
  getPhoneLatestVerifiedDate,
} from '../../utils/phonePricing';

interface AdminOverviewTabProps {
  phones: Phone[];
  firestoreIds: ReadonlySet<string>;
  importLogs: ImportAuditLogRecord[];
  onEditPhone: (phone: Phone) => void;
  onAddNewPhone: () => void;
  onOpenManage: () => void;
}

export function getPhoneClassification(
  phone: Phone
): 'verified' | 'sample_demo' | 'unverified' {
  if (phone.dataOrigin) return phone.dataOrigin;
  const hasVerifiedPrice = phone.variants.some(
    (v) =>
      v.official.verificationState === 'verified' ||
      v.unofficial.verificationState === 'verified'
  );
  if (hasVerifiedPrice || phone.specVerificationState === 'verified_reference') {
    return 'verified';
  }
  const hasSamplePrice = phone.variants.some(
    (v) =>
      v.official.verificationState === 'sample_demo' ||
      v.unofficial.verificationState === 'sample_demo'
  );
  if (hasSamplePrice || phone.specVerificationState === 'sample_demo') {
    return 'sample_demo';
  }
  return 'unverified';
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  phones,
  firestoreIds,
  importLogs,
  onEditPhone,
  onAddNewPhone,
  onOpenManage,
}) => {
  const { lang, t } = useLanguage();

  const stats = useMemo(() => {
    const brandSet = new Set<string>();
    let officialAvailable = 0;
    let unofficialAvailable = 0;
    let unverifiedPrices = 0;
    let verifiedOrigin = 0;
    let demoOrigin = 0;
    let unverifiedOrigin = 0;

    for (const phone of phones) {
      if (phone.brand) brandSet.add(phone.brand);
      const offMin = getPhoneChannelMinPrice(phone, 'official');
      const unoffMin = getPhoneChannelMinPrice(phone, 'unofficial');
      if (offMin !== null) officialAvailable += 1;
      if (unoffMin !== null) unofficialAvailable += 1;

      const hasUnverifiedVariantPrice = phone.variants.some(
        (v) =>
          v.official.verificationState === 'unverified' ||
          v.unofficial.verificationState === 'unverified' ||
          v.official.currentPriceBDT === null ||
          v.unofficial.currentPriceBDT === null
      );
      if (hasUnverifiedVariantPrice || (offMin === null && unoffMin === null)) {
        unverifiedPrices += 1;
      }

      const origin = getPhoneClassification(phone);
      if (origin === 'verified') verifiedOrigin += 1;
      else if (origin === 'sample_demo') demoOrigin += 1;
      else unverifiedOrigin += 1;
    }

    return {
      totalModels: phones.length,
      totalBrands: brandSet.size,
      officialAvailable,
      unofficialAvailable,
      unverifiedPrices,
      firestoreSaved: phones.filter((p) => firestoreIds.has(p.id)).length,
      verifiedOrigin,
      demoOrigin,
      unverifiedOrigin,
    };
  }, [phones, firestoreIds]);

  const recentlyUpdated = useMemo(() => {
    return [...phones]
      .sort((a, b) => {
        const msA = a.updatedAtMs ?? 0;
        const msB = b.updatedAtMs ?? 0;
        if (msA !== msB) return msB - msA;
        const dA = getPhoneLatestVerifiedDate(a) ?? '';
        const dB = getPhoneLatestVerifiedDate(b) ?? '';
        return dB.localeCompare(dA);
      })
      .slice(0, 6);
  }, [phones]);

  const kpiCards = [
    {
      label: t.admin.kpi.totalModels,
      value: formatNumber(stats.totalModels, lang),
      icon: Smartphone,
      accent: 'text-[#0B1F44] bg-blue-50',
    },
    {
      label: t.admin.kpi.totalBrands,
      value: formatNumber(stats.totalBrands, lang),
      icon: Tag,
      accent: 'text-blue-700 bg-blue-50',
    },
    {
      label: t.admin.kpi.officialAvailable,
      value: formatNumber(stats.officialAvailable, lang),
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: t.admin.kpi.unofficialAvailable,
      value: formatNumber(stats.unofficialAvailable, lang),
      icon: ShieldCheck,
      accent: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: t.admin.kpi.unverifiedPrices,
      value: formatNumber(stats.unverifiedPrices, lang),
      icon: AlertCircle,
      accent: 'text-amber-700 bg-amber-50',
    },
    {
      label: t.admin.kpi.firestoreSaved,
      value: formatNumber(stats.firestoreSaved, lang),
      icon: Database,
      accent: 'text-slate-700 bg-slate-100',
    },
  ];

  const formatOriginBadge = (origin: 'verified' | 'sample_demo' | 'unverified') => {
    if (origin === 'verified') {
      return (
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
          {t.admin.manage.originVerified}
        </span>
      );
    }
    if (origin === 'sample_demo') {
      return (
        <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
          {t.admin.manage.originDemo}
        </span>
      );
    }
    return (
      <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
        {t.admin.manage.originUnverified}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${kpi.accent}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#0B1F44]">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-600 font-medium mt-1 leading-snug">
                {kpi.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Data Verification & Origin Separation Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F44]">
              {t.admin.overview.originBreakdown}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {t.admin.overview.originNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddNewPhone}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0B1F44] hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>{t.admin.overview.addFirstPhone}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-900">
              {t.admin.kpi.verifiedOrigin}
            </p>
            <p className="font-mono-num text-xl font-bold text-emerald-800 mt-1">
              {formatNumber(stats.verifiedOrigin, lang)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200">
            <p className="text-xs font-semibold text-blue-900">
              {t.admin.kpi.demoOrigin}
            </p>
            <p className="font-mono-num text-xl font-bold text-blue-800 mt-1">
              {formatNumber(stats.demoOrigin, lang)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
            <p className="text-xs font-semibold text-amber-900">
              {t.admin.manage.originUnverified}
            </p>
            <p className="font-mono-num text-xl font-bold text-amber-800 mt-1">
              {formatNumber(stats.unverifiedOrigin, lang)}
            </p>
          </div>
        </div>
      </div>

      {/* Recently Updated Phones & Recent Bulk Imports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F44]">
              {t.admin.overview.recentlyUpdated}
            </h2>
            <button
              type="button"
              onClick={onOpenManage}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 cursor-pointer"
            >
              {t.admin.overview.viewAllPhones}
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentlyUpdated.map((phone) => {
              const offPrice = getPhoneChannelMinPrice(phone, 'official');
              const origin = getPhoneClassification(phone);
              const latestDate =
                phone.updatedAtMs
                  ? new Date(phone.updatedAtMs).toISOString().slice(0, 10)
                  : getPhoneLatestVerifiedDate(phone) || '—';

              return (
                <div
                  key={phone.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#0B1F44] truncate">
                        {phone.brand} {phone.model}
                      </p>
                      {formatOriginBadge(origin)}
                    </div>
                    <p className="text-xs text-slate-500 font-mono-num mt-0.5 truncate">
                      {offPrice !== null
                        ? `${t.card.officialShort}: ${formatBDT(offPrice, lang)}`
                        : t.card.priceNotVerified}
                      {' · '}
                      {t.admin.overview.updatedTimeLabel}: {latestDate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditPhone(phone)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 hover:border-blue-600 text-xs font-semibold text-slate-700 hover:text-blue-700 shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.admin.manage.editBtn}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-[#0B1F44] mb-4 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-blue-700" aria-hidden="true" />
            <span>{t.admin.overview.recentImports}</span>
          </h2>

          {importLogs.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {importLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                  <div className="flex items-center justify-between font-semibold text-[#0B1F44]">
                    <span className="uppercase font-mono-num">{log.sourceType}</span>
                    <span className="font-mono-num text-slate-500">
                      {log.createdAtMs
                        ? new Date(log.createdAtMs).toISOString().slice(0, 10)
                        : '—'}
                    </span>
                  </div>
                  <p className="text-slate-600 font-mono-num">
                    {formatNumber(log.importedModelsCount, lang)} models ·{' '}
                    {formatNumber(log.importedVariantsCount, lang)} variants ·{' '}
                    {formatNumber(log.skippedDuplicatesCount, lang)} skipped
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">
              {t.admin.overview.noImportsYet}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
