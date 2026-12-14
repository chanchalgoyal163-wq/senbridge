import React, { useState } from 'react';
import { MapPin, Phone, CheckCircle2 } from 'lucide-react';
import type { LanguageCode, LondonBorough } from '../types';
import { getTranslation } from '../i18n/translations';
import { BottomSheet, Button, Card } from './ui';

interface SosSheetProps {
  open: boolean;
  onClose: () => void;
  lang: LanguageCode;
  borough: LondonBorough;
  onOpenUrgentChildcare: () => void;
}

type ConfirmTarget =
  | null
  | { label: string; number: string; note: string };

const SEND_ADVICE_LINES = [
  { name: 'Local SENDIASS', number: '020 7364 6489', note: 'Free impartial EHCP & school advice' },
  { name: 'IPSEA Helpline', number: '0800 018 4016', note: 'Independent SEND legal guidance' },
  { name: 'Contact Helpline', number: '0808 808 3555', note: 'For families with disabled children' },
];

export function SosSheet({
  open,
  onClose,
  lang,
  borough,
  onOpenUrgentChildcare,
}: SosSheetProps) {
  const t = getTranslation(lang);
  const [confirmCall, setConfirmCall] = useState<ConfirmTarget>(null);
  const [showAdviceLines, setShowAdviceLines] = useState(false);
  const [callPlaced, setCallPlaced] = useState<string | null>(null);
  const [locationShared, setLocationShared] = useState(false);

  const handleClose = () => {
    setConfirmCall(null);
    setShowAdviceLines(false);
    setCallPlaced(null);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={handleClose} title={t.sosTitle}>
      {callPlaced ? (
        <div className="py-4 text-center flex flex-col items-center gap-4">
          <CheckCircle2 className="w-12 h-12 text-[#2A9D8F]" />
          <p className="text-[18px] font-extrabold text-[#1F2937]">
            Simulated call started: {callPlaced}
          </p>
          <p className="text-[14px] text-[#6B7280]">
            In a real emergency in the UK, dial 999 or 111 directly from your phone.
          </p>
          <Button onClick={handleClose}>{t.done}</Button>
        </div>
      ) : confirmCall ? (
        <div className="flex flex-col gap-4">
          <Card className="text-center flex flex-col gap-2">
            <div className="text-[14px] font-bold text-[#6B7280]">{t.sosConfirmCall}</div>
            <div className="text-[22px] font-extrabold text-[#1F2937]">
              {confirmCall.label}
            </div>
            <div className="text-[20px] font-extrabold text-[#E63946] tabular-nums">
              {confirmCall.number}
            </div>
            <p className="text-[14px] text-[#6B7280]">{confirmCall.note}</p>
          </Card>
          <button
            type="button"
            onClick={() => setCallPlaced(`${confirmCall.label} (${confirmCall.number})`)}
            className="w-full h-14 rounded-[18px] bg-[#E63946] text-white font-extrabold text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Phone className="w-5 h-5" />
            <span>{t.sosCallNow}</span>
          </button>
          <Button variant="secondary" onClick={() => setConfirmCall(null)}>
            {t.cancel}
          </Button>
        </div>
      ) : showAdviceLines ? (
        <div className="flex flex-col gap-3">
          {SEND_ADVICE_LINES.map((line) => (
            <Card key={line.name} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[16px] font-extrabold text-[#1F2937]">{line.name}</div>
                <div className="text-[13px] text-[#6B7280]">{line.note}</div>
                <div className="text-[14px] font-bold text-[#1E776C] tabular-nums mt-0.5">
                  {line.number}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfirmCall({ label: line.name, number: line.number, note: line.note })
                }
                className="min-h-[44px] px-4 rounded-[14px] bg-[#2A9D8F] text-white font-bold text-[14px] cursor-pointer shrink-0"
              >
                Call
              </button>
            </Card>
          ))}
          <Button variant="secondary" onClick={() => setShowAdviceLines(false)}>
            {t.back}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-[16px] font-bold text-[#1F2937] mb-1">{t.sosSubtitle}</p>

          <button
            type="button"
            onClick={() =>
              setConfirmCall({
                label: 'Emergency Services',
                number: '999',
                note: 'Immediate danger or life-threatening emergency',
              })
            }
            className="w-full h-14 px-5 rounded-[18px] bg-[#E63946] text-white font-extrabold text-[17px] flex items-center justify-between cursor-pointer shadow-sm"
          >
            <span>🚨 {t.sosCall999}</span>
            <Phone className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setConfirmCall({
                label: 'NHS 111',
                number: '111',
                note: 'Urgent medical or mental health advice 24/7',
              })
            }
            className="w-full h-14 px-5 rounded-[18px] bg-white border-2 border-[#2A9D8F] text-[#1F2937] font-extrabold text-[17px] flex items-center justify-between cursor-pointer"
          >
            <span>🩺 {t.sosNhs111}</span>
            <Phone className="w-5 h-5 text-[#1E776C]" />
          </button>

          <button
            type="button"
            onClick={() => setShowAdviceLines(true)}
            className="w-full h-14 px-5 rounded-[18px] bg-white border border-[#E5E0D5] text-[#1F2937] font-extrabold text-[17px] flex items-center justify-between cursor-pointer"
          >
            <span>💬 {t.sosSendAdvice}</span>
            <span className="text-[13px] font-bold text-[#6B7280]">SENDIASS · IPSEA</span>
          </button>

          <button
            type="button"
            onClick={() => {
              handleClose();
              onOpenUrgentChildcare();
            }}
            className="w-full h-14 px-5 rounded-[18px] bg-[#F4C95D]/35 text-[#1F2937] font-extrabold text-[17px] flex items-center justify-between cursor-pointer"
          >
            <span>👶 {t.sosUrgentCare}</span>
            <span className="text-[13px] font-bold text-[#1F2937]">{borough}</span>
          </button>

          <button
            type="button"
            onClick={() => setLocationShared(true)}
            className="mt-2 min-h-[44px] px-3 text-[14px] font-bold text-[#1E776C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>
              {locationShared
                ? `${t.sosLocationShared} (${borough})`
                : t.sosShareLocation}
            </span>
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
