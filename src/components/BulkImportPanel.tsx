import React, { useMemo, useRef, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Upload, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatNumber } from '../i18n/translations';
import { Phone } from '../types/phone';
import {
  exportPhonesToCSV,
  parseBulkImport,
  SAMPLE_CSV_TEMPLATE,
  SAMPLE_JSON_TEMPLATE,
} from '../utils/bulkImport';

interface BulkImportPanelProps {
  currentPhones: Phone[];
  hasCustomImports: boolean;
  onImportPhones: (phones: Phone[]) => void;
  onResetCatalog: () => void;
  onClose: () => void;
}

export const BulkImportPanel: React.FC<BulkImportPanelProps> = ({
  currentPhones,
  hasCustomImports,
  onImportPhones,
  onResetCatalog,
  onClose,
}) => {
  const { lang, t } = useLanguage();
  const [rawInput, setRawInput] = useState(SAMPLE_CSV_TEMPLATE);
  const [skipExistingModels, setSkipExistingModels] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const existingIdSet = useMemo(
    () => new Set(currentPhones.map((p) => p.id)),
    [currentPhones]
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
    return parseBulkImport(rawInput, existingIdSet, skipExistingModels);
  }, [rawInput, existingIdSet, skipExistingModels]);

  const totalVariants = useMemo(
    () => currentPhones.reduce((sum, p) => sum + p.variants.length, 0),
    [currentPhones]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawInput(reader.result);
        setStatusMessage('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportClick = () => {
    if (parsedPreview.phones.length === 0) return;
    onImportPhones(parsedPreview.phones);
    const msg = t.bulkImport.importedSuccess
      .replace('{phones}', formatNumber(parsedPreview.phones.length, lang))
      .replace('{variants}', formatNumber(parsedPreview.variantCount, lang));
    setStatusMessage(msg);
  };

  const handleExportCsv = () => {
    const csv = exportPhonesToCSV(currentPhones);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'phonedambd-catalog.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-blue-200 rounded-2xl p-5 sm:p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F44] flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-700" aria-hidden="true" />
            <span>{t.bulkImport.title}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.bulkImport.subtitle}</p>
          <p className="text-xs font-mono-num text-blue-700 font-semibold mt-1">
            {t.bulkImport.customCountNotice
              .replace('{total}', formatNumber(currentPhones.length, lang))
              .replace('{variants}', formatNumber(totalVariants, lang))}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.bulkImport.close}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 self-start cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bulkImport.close}</span>
        </button>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center gap-2 my-4">
        <button
          type="button"
          onClick={() => {
            setRawInput(SAMPLE_CSV_TEMPLATE);
            setStatusMessage('');
          }}
          className="px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          {t.bulkImport.loadSampleCsv}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawInput(SAMPLE_JSON_TEMPLATE);
            setStatusMessage('');
          }}
          className="px-3 py-1.5 min-h-[38px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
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
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-slate-300 bg-white hover:border-blue-600 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bulkImport.uploadFile}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-slate-300 bg-white hover:border-blue-600 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bulkImport.exportCsv}</span>
        </button>

        {hasCustomImports && (
          <button
            type="button"
            onClick={() => {
              onResetCatalog();
              setStatusMessage('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-[#0B1F44] text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.bulkImport.resetDatabase}</span>
          </button>
        )}
      </div>

      {/* Duplicate Handling Option */}
      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 mb-3 cursor-pointer">
        <input
          type="checkbox"
          checked={skipExistingModels}
          onChange={(e) => {
            setSkipExistingModels(e.target.checked);
            setStatusMessage('');
          }}
          className="rounded border-slate-300 text-blue-700 focus:ring-blue-700"
        />
        <span>{t.bulkImport.skipExistingLabel}</span>
      </label>

      {/* Textarea */}
      <textarea
        rows={6}
        value={rawInput}
        onChange={(e) => {
          setRawInput(e.target.value);
          setStatusMessage('');
        }}
        placeholder={t.bulkImport.placeholder}
        className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 bg-slate-50 focus:bg-white focus:border-blue-700 focus:outline-none"
      />

      {parsedPreview.errors.length > 0 && (
        <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
          {parsedPreview.errors.slice(0, 4).map((err, i) => (
            <p key={i}>{err}</p>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-600 font-mono-num space-y-0.5">
          {statusMessage ? (
            <p className="font-semibold text-blue-700">{statusMessage}</p>
          ) : parsedPreview.phones.length > 0 ? (
            <p>
              {t.bulkImport.parsedSummary
                .replace('{phones}', formatNumber(parsedPreview.phones.length, lang))
                .replace('{variants}', formatNumber(parsedPreview.variantCount, lang))}
            </p>
          ) : null}
          {parsedPreview.skippedDuplicates > 0 && (
            <p className="text-amber-700 font-medium">
              {t.bulkImport.skippedDuplicatesNotice.replace(
                '{count}',
                formatNumber(parsedPreview.skippedDuplicates, lang)
              )}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={parsedPreview.phones.length === 0}
          onClick={handleImportClick}
          className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0B1F44] hover:bg-blue-800 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          {t.bulkImport.importButton}
        </button>
      </div>
    </div>
  );
};
