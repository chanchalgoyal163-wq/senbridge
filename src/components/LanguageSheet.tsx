import React from 'react';
import { Check } from 'lucide-react';
import type { LanguageCode } from '../types';
import { LANGUAGES, getTranslation } from '../i18n/translations';
import { BottomSheet } from './ui';

interface LanguageSheetProps {
  open: boolean;
  onClose: () => void;
  currentLang: LanguageCode;
  onSelect: (code: LanguageCode) => void;
}

export function LanguageSheet({
  open,
  onClose,
  currentLang,
  onSelect,
}: LanguageSheetProps) {
  const t = getTranslation(currentLang);

  return (
    <BottomSheet open={open} onClose={onClose} title={t.chooseLanguage}>
      <div className="grid grid-cols-1 gap-2.5">
        {LANGUAGES.map((lang) => {
          const active = lang.code === currentLang;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                onSelect(lang.code);
                onClose();
              }}
              aria-pressed={active}
              className={`w-full min-h-[52px] px-4 py-3 rounded-[16px] flex items-center justify-between transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2A9D8F]/12 border-2 border-[#2A9D8F] text-[#1F2937]'
                  : 'bg-white border border-[#EAE6DC] text-[#1F2937] hover:border-[#2A9D8F]'
              }`}
            >
              <span className="flex items-center gap-3 text-[17px] font-bold">
                <span className="text-xl" aria-hidden="true">
                  {lang.flag}
                </span>
                <span>{lang.nativeName}</span>
              </span>
              {active && <Check className="w-5 h-5 text-[#1E776C]" />}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
