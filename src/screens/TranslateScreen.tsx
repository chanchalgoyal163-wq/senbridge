import React, { useRef, useState } from 'react';
import { Camera, Check, Copy, FileText, Globe, Volume2 } from 'lucide-react';
import type { Booking, LanguageCode } from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { SAMPLE_COUNCIL_LETTER } from '../data/content';
import { translateContentAi } from '../services/aiClient';
import { BackHeader, BottomSheet, Button, Card } from '../components/ui';

interface TranslateScreenProps {
  lang: LanguageCode;
  onBookInterpreter: (booking: Booking) => void;
  onBack: () => void;
}

export function TranslateScreen({
  lang,
  onBookInterpreter,
  onBack,
}: TranslateScreenProps) {
  const t = getTranslation(lang);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [sourceText, setSourceText] = useState('');
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<{ data: string; mimeType: string } | null>(null);
  const [targetCode, setTargetCode] = useState<LanguageCode>(lang === 'en' ? 'tr' : lang);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Interpreter bottom sheet state
  const [interpreterOpen, setInterpreterOpen] = useState(false);
  const [meetingDate, setMeetingDate] = useState('Thu 12 Mar');
  const [meetingTime, setMeetingTime] = useState('10:00');
  const [eligibleFree, setEligibleFree] = useState(true);
  const [interpreterBooked, setInterpreterBooked] = useState(false);

  const targetLangOption = LANGUAGES.find((l) => l.code === targetCode) ?? LANGUAGES[0];

  const handleTranslate = async () => {
    if (!sourceText.trim() && !uploadedBase64) return;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const { translatedText } = await translateContentAi({
        text: sourceText.trim() || undefined,
        fileBase64: uploadedBase64?.data,
        mimeType: uploadedBase64?.mimeType,
        targetLanguage: targetLangOption.englishName,
      });
      setResult(translatedText);
    } catch {
      setError(t.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploadedName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      setUploadedBase64({ data: base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
    } catch {
      // clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (!result || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(result);
    u.lang = targetLangOption.speechLang;
    window.speechSynthesis.speak(u);
  };

  const confirmInterpreter = () => {
    onBookInterpreter({
      id: `interp-${Date.now()}`,
      providerId: 'interpreter-service',
      providerName: `${targetLangOption.nativeName} SEND Interpreter`,
      category: 'interpreter',
      date: meetingDate,
      timeSlot: meetingTime,
      childNote: 'Council / school SEND meeting interpreter',
      priceLabel: eligibleFree ? t.free : '£18/hr',
      status: 'confirmed',
      language: targetLangOption.nativeName,
    });
    setInterpreterBooked(true);
  };

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.translateTitle} onBack={onBack} backLabel={t.back} />
      <p className="text-[15px] text-[#6B7280] -mt-3">{t.translateSub}</p>

      <Card className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#1E776C]" />
            <span>{t.uploadLetterPhoto}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSourceText(SAMPLE_COUNCIL_LETTER);
              setUploadedName(null);
              setUploadedBase64(null);
            }}
            className="min-h-[44px] px-3 rounded-[14px] text-[14px] font-bold text-[#1E776C] hover:bg-[#2A9D8F]/10 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>{t.trySampleLetter}</span>
          </button>
        </div>

        {uploadedName && (
          <div className="px-3.5 py-2 rounded-[12px] bg-[#2A9D8F]/10 text-[14px] font-bold text-[#1E776C]">
            📷 {uploadedName}
          </div>
        )}

        <textarea
          rows={4}
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder={t.pasteOrUpload}
          aria-label={t.pasteOrUpload}
          className="w-full p-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[16px] text-[#1F2937]"
        />

        <label className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-bold text-[#6B7280] flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-[#1E776C]" />
            {t.translateInto}
          </span>
          <select
            value={targetCode}
            onChange={(e) => setTargetCode(e.target.value as LanguageCode)}
            className="h-11 px-3 rounded-[12px] bg-[#FAF8F3] border border-[#E5E0D5] text-[15px] font-bold text-[#1F2937]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.nativeName}
              </option>
            ))}
          </select>
        </label>

        <Button
          onClick={handleTranslate}
          disabled={loading || (!sourceText.trim() && !uploadedBase64)}
        >
          {loading ? t.thinking : t.translateBtn}
        </Button>
      </Card>

      {error && (
        <Card className="bg-[#FFF6F6] border border-[#E63946]/30 flex items-center justify-between gap-3 py-3">
          <span className="text-[14px] font-bold text-[#1F2937]">{error}</span>
          <button
            type="button"
            onClick={handleTranslate}
            className="min-h-[44px] px-3 text-[14px] font-bold text-[#1E776C] underline cursor-pointer"
          >
            {t.tryAgain}
          </button>
        </Card>
      )}

      {result && (
        <Card className="flex flex-col gap-3 border border-[#2A9D8F]/25">
          <div className="text-[14px] font-bold text-[#1E776C]">
            {targetLangOption.flag} {targetLangOption.nativeName}
          </div>
          <p className="text-[16px] text-[#1F2937] whitespace-pre-line leading-relaxed">
            {result}
          </p>
          <div className="flex items-center gap-2 pt-2 border-t border-[#F1EDE3]">
            <button
              type="button"
              onClick={handleSpeak}
              className="min-h-[44px] px-4 rounded-[12px] bg-[#FAF8F3] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#1E776C]" />
              <span>{t.readAloud}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-4 rounded-[12px] bg-[#FAF8F3] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#2A9D8F]" />
              ) : (
                <Copy className="w-4 h-4 text-[#1E776C]" />
              )}
              <span>{copied ? t.copied : t.copyText}</span>
            </button>
          </div>
        </Card>
      )}

      <Button
        variant="secondary"
        onClick={() => {
          setInterpreterBooked(false);
          setInterpreterOpen(true);
        }}
      >
        {t.bookInterpreterBtn}
      </Button>

      {/* Book Interpreter Sheet */}
      <BottomSheet
        open={interpreterOpen}
        onClose={() => setInterpreterOpen(false)}
        title={t.interpreterTitle}
      >
        {interpreterBooked ? (
          <div className="text-center py-4 flex flex-col items-center gap-4">
            <div className="text-4xl">✅</div>
            <h3 className="text-[22px] font-extrabold text-[#1F2937]">{t.bookedTitle}</h3>
            <p className="text-[15px] text-[#6B7280]">
              {targetLangOption.nativeName} · {meetingDate} · {meetingTime}
            </p>
            <Button onClick={() => setInterpreterOpen(false)}>{t.done}</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="bg-[#F4C95D]/25 rounded-[14px] p-3.5 text-[14px] font-bold text-[#1F2937]">
              💛 {t.interpreterFreeNote}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[14px] font-bold text-[#6B7280]">Date</span>
                <select
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="h-12 px-3 rounded-[14px] bg-white border border-[#E5E0D5] font-semibold"
                >
                  <option>Thu 12 Mar</option>
                  <option>Fri 13 Mar</option>
                  <option>Mon 16 Mar</option>
                  <option>Tue 17 Mar</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[14px] font-bold text-[#6B7280]">Time</span>
                <select
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  className="h-12 px-3 rounded-[14px] bg-white border border-[#E5E0D5] font-semibold"
                >
                  <option>09:30</option>
                  <option>10:00</option>
                  <option>13:30</option>
                  <option>15:00</option>
                </select>
              </label>
            </div>

            <label className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-[14px] border border-[#EAE6DC] cursor-pointer">
              <span className="text-[15px] font-bold text-[#1F2937]">
                Apply SENbridge free eligibility
              </span>
              <input
                type="checkbox"
                checked={eligibleFree}
                onChange={(e) => setEligibleFree(e.target.checked)}
                className="w-5 h-5 accent-[#2A9D8F]"
              />
            </label>

            <Button onClick={confirmInterpreter}>{t.confirmBooking}</Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
