import React from 'react';
import { Scale, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatNumber } from '../i18n/translations';
import { Phone } from '../types/phone';

interface CompareDockProps {
  selectedPhones: Phone[];
  onRemove: (phoneId: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
}

export const CompareDock: React.FC<CompareDockProps> = ({
  selectedPhones,
  onRemove,
  onClear,
  onOpenCompare,
}) => {
  const { lang, t } = useLanguage();

  if (selectedPhones.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#0B1F44] text-white border-t border-blue-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-x-auto min-w-0">
          <Scale className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold whitespace-nowrap shrink-0">
            {t.compare.dockTitle} ({formatNumber(selectedPhones.length, lang)}/{formatNumber(3, lang)})
          </span>

          <div className="flex items-center gap-2">
            {selectedPhones.map((phone) => (
              <span
                key={phone.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-900/80 border border-blue-700 text-xs font-medium whitespace-nowrap"
              >
                <span className="truncate max-w-[110px] sm:max-w-[160px]">{phone.model}</span>
                <button
                  type="button"
                  onClick={() => onRemove(phone.id)}
                  aria-label={`${t.compare.removeSlot} ${phone.model}`}
                  className="text-blue-200 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClear}
            className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-blue-200 hover:text-white cursor-pointer"
          >
            {t.compare.dockClear}
          </button>
          <button
            type="button"
            onClick={onOpenCompare}
            className="px-4 py-1.5 min-h-[36px] rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0B1F44] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.compare.dockCompareNow}
          </button>
        </div>
      </div>
    </div>
  );
};
