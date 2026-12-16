import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatNumber } from '../../i18n/translations';
import { Phone } from '../../types/phone';
import {
  exportPhonesToCSV,
  parseBulkImport,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_JSON_TEMPLATE,
} from '../../utils/bulkImport';

interface AdminBulkImportTabProps {
  allPhones: Phone[];
  onCommitImportToFirestore: (
    phones: Phone[],
    meta: {
      sourceType: 'csv' | 'json';
      skippedDuplicatesCount: number;
      errorCount: number;
    }
  ) => Promise<void>;
}

export const AdminBulkImportTab: React.FC<AdminBulkImportTabProps> = ({
  allPhones,
  onCommitImportToFirestore,
}) => {
  const { lang, t } = useLanguage();
  const [rawInput, setRawInput] = useState(SAMPLE_CSV_TEMPLATE);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const existingIdSet = useMemo(
    () => new Set(allPhones.map((p) => p.id)),
    [allPhones]
  );

  const parsedPreview = useMemo(() => {
    if (!rawInput.trim()) {
      return {
        phones: [],
        variantCount: 0,
        skippedDuplicates: 0,
        duplicateIds: [],
        errors: [],
      };
    }
    return parseBulkImport(rawInput, existingIdSet, !overwriteExisting);
  }, [rawInput, existingIdSet, overwriteExisting]);

  const detectedFormat: 'csv' | 'json' = rawInput.trim().startsWith('[') || rawInput.trim().startsWith('{')
    ? 'json'
    : 'csv';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawInput(reader.result);
        setStatusMessage('');
        setErrorMessage('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCsv = () => {
    const csv = exportPhonesToCSV(allPhones);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'phonedambd-catalog-export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveBatch = async () => {
    if (parsedPreview.phones.length === 0) return;
    setCommitting(true);
    setStatusMessage('');
    setErrorMessage('');
    try {
      await onCommitImportToFirestore(parsedPreview.phones, {
        sourceType: detectedFormat,
        skippedDuplicatesCount: parsedPreview.skippedDuplicates,
        errorCount: parsedPreview.errors.length,
      });
      setStatusMessage(
        t.admin.bulk.dbSavedSuccess
          .replace('{phones}', formatNumber(parsedPreview.phones.length, lang))
          .replace('{variants}', formatNumber(parsedPreview.variantCount, lang))
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Batch write failed');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-[#0B1F44] flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-blue-700" aria-hidden="true" />
          <span>{t.admin.bulk.title}</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          {t.admin.bulk.subtitle}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setRawInput(SAMPLE_CSV_TEMPLATE);
            setStatusMessage('');
            setErrorMessage('');
          }}
          className="px-3 py-2 min-h-[40px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
        >
          {t.bulkImport.loadSampleCsv}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawInput(SAMPLE_JSON_TEMPLATE);
            setStatusMessage('');
            setErrorMessage('');
          }}
          className="px-3 py-2 min-h-[40px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
        >
          {t.bulkImport.loadSampleJson}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.json,text/csv,application/json"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:border-blue-600 text-slate-700 text-xs font-semibold cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bulkImport.uploadFile}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:border-blue-600 text-slate-700 text-xs font-semibold cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bulkImport.exportCsv}</span>
        </button>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={overwriteExisting}
          onChange={(e) => {
            setOverwriteExisting(e.target.checked);
            setStatusMessage('');
          }}
          className="rounded border-slate-300"
        />
        <span>{t.admin.bulk.overwriteExistingLabel}</span>
      </label>

      <textarea
        rows={8}
        value={rawInput}
        onChange={(e) => {
          setRawInput(e.target.value);
          setStatusMessage('');
          setErrorMessage('');
        }}
        placeholder={t.bulkImport.placeholder}
        className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 bg-slate-50 focus:bg-white focus:border-blue-700 focus:outline-none"
      />

      {parsedPreview.errors.length > 0 && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
          {parsedPreview.errors.slice(0, 8).map((err, i) => (
            <p key={i} className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{err}</span>
            </p>
          ))}
        </div>
      )}

      {parsedPreview.skippedDuplicates > 0 && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800">
          {t.bulkImport.skippedDuplicatesNotice.replace(
            '{count}',
            formatNumber(parsedPreview.skippedDuplicates, lang)
          )}
          {parsedPreview.duplicateIds.length > 0
            ? ` (${parsedPreview.duplicateIds.slice(0, 5).join(', ')})`
            : ''}
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <p className="text-xs font-mono-num text-slate-600">
          {t.bulkImport.parsedSummary
            .replace('{phones}', formatNumber(parsedPreview.phones.length, lang))
            .replace('{variants}', formatNumber(parsedPreview.variantCount, lang))}
        </p>

        <button
          type="button"
          disabled={committing || parsedPreview.phones.length === 0}
          onClick={() => void handleSaveBatch()}
          className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0B1F44] hover:bg-blue-800 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {committing ? t.admin.bulk.savingToDbBtn : t.admin.bulk.saveToDbBtn}
        </button>
      </div>
    </div>
  );
};
