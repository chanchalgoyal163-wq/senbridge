import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Star } from 'lucide-react';
import type { Booking, ChildProfile, LanguageCode, ProviderListing } from '../types';
import { getTranslation } from '../i18n/translations';
import { PROVIDERS } from '../data/providers';
import { AvatarBadge, BackHeader, Button, Card, ProgressDots } from '../components/ui';

interface BookingScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  initialProvider: ProviderListing | null;
  meetingMode: boolean;
  onConfirmBooking: (booking: Booking) => void;
  onDone: () => void;
  onBack: () => void;
}

const MEETING_DATES = ['Tomorrow', 'Thu 12 Mar', 'Fri 13 Mar', 'Mon 16 Mar'];
const MEETING_TIMES = ['09:30', '11:00', '13:30', '15:00'];

export function BookingScreen({
  lang,
  profile,
  initialProvider,
  meetingMode,
  onConfirmBooking,
  onDone,
  onBack,
}: BookingScreenProps) {
  const t = getTranslation(lang);

  const bookableProviders = useMemo(() => {
    if (meetingMode) {
      return PROVIDERS.filter(
        (p) => p.category === 'childcare' || p.shortNoticeCare
      );
    }
    return PROVIDERS.filter((p) => p.category !== 'volunteering');
  }, [meetingMode]);

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [selectedProvider, setSelectedProvider] = useState<ProviderListing>(
    initialProvider ?? bookableProviders[0]
  );
  const [selectedDate, setSelectedDate] = useState(MEETING_DATES[0]);
  const [selectedTime, setSelectedTime] = useState(
    initialProvider?.availableSlots[0] ?? MEETING_TIMES[1]
  );
  const [childNote, setChildNote] = useState(
    `${profile.nickname} (${profile.age}) likes calm voices and visual timers.`
  );

  const handleConfirm = () => {
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      providerId: selectedProvider.id,
      providerName: selectedProvider.name,
      category: selectedProvider.category,
      date: selectedDate,
      timeSlot: selectedTime,
      childNote: childNote.trim(),
      priceLabel: selectedProvider.priceLabel,
      status: 'confirmed',
      isMeetingCare: meetingMode,
    };
    onConfirmBooking(newBooking);
    setStep(3);
  };

  // Success Screen
  if (step === 3) {
    return (
      <div className="px-6 py-12 flex flex-col items-center text-center gap-5">
        <div className="w-20 h-20 rounded-full bg-[#2A9D8F]/15 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-[#2A9D8F]" />
        </div>
        <div>
          <h1 className="text-[28px] font-extrabold text-[#1F2937]">{t.bookedTitle}</h1>
          <p className="text-[16px] text-[#6B7280] mt-1">{t.bookedSub}</p>
        </div>
        <Card className="w-full text-left flex flex-col gap-1.5">
          <div className="text-[17px] font-extrabold text-[#1F2937]">
            {selectedProvider.name}
          </div>
          <div className="text-[15px] text-[#6B7280] tabular-nums">
            {selectedDate} · {selectedTime} · {selectedProvider.priceLabel}
          </div>
        </Card>
        <Button onClick={onDone}>{t.done}</Button>
      </div>
    );
  }

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-5">
      <BackHeader
        title={meetingMode ? t.meetingCareTitle : t.bookHelpTitle}
        onBack={step === 0 ? onBack : () => setStep((s) => (s - 1) as 0 | 1)}
        backLabel={t.back}
      />

      <div className="-mt-3">
        <ProgressDots total={3} current={step} />
      </div>

      {/* STEP 1: Choose provider & time */}
      {step === 0 && (
        <div className="flex flex-col gap-4">
          {meetingMode && (
            <p className="text-[15px] text-[#6B7280] -mt-1">{t.meetingCareSub}</p>
          )}

          {/* Meeting Date & Time Picker */}
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#1F2937]">
              <Calendar className="w-4 h-4 text-[#1E776C]" />
              <span>{t.chooseTime}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MEETING_DATES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDate(d)}
                  aria-pressed={selectedDate === d}
                  className={`min-h-[44px] rounded-[12px] text-[14px] font-bold transition-colors cursor-pointer ${
                    selectedDate === d
                      ? 'bg-[#2A9D8F] text-white'
                      : 'bg-[#FAF8F3] text-[#1F2937] border border-[#E5E1D6]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {MEETING_TIMES.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => setSelectedTime(time)}
                  aria-pressed={selectedTime === time}
                  className={`min-h-[44px] rounded-[12px] text-[14px] font-bold tabular-nums transition-colors cursor-pointer ${
                    selectedTime === time
                      ? 'bg-[#2A9D8F] text-white'
                      : 'bg-[#FAF8F3] text-[#1F2937] border border-[#E5E1D6]'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </Card>

          {/* Verified Sitters / Selected Provider */}
          {!initialProvider ? (
            <div className="flex flex-col gap-2.5">
              {bookableProviders.slice(0, 4).map((p) => {
                const active = selectedProvider.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProvider(p)}
                    aria-pressed={active}
                    className={`w-full text-left p-4 rounded-[18px] bg-white flex items-center gap-3.5 transition-all cursor-pointer ${
                      active
                        ? 'border-2 border-[#2A9D8F] shadow-[0_4px_16px_rgba(42,157,143,0.16)]'
                        : 'border border-[#EAE6DC]'
                    }`}
                  >
                    <AvatarBadge initials={p.initials} color={p.avatarColor} size={46} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[16px] font-extrabold text-[#1F2937] truncate">
                        {p.name}
                      </div>
                      <div className="text-[14px] text-[#6B7280] flex items-center gap-2 tabular-nums">
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#1F2937]">
                          <Star className="w-3.5 h-3.5 fill-[#F4C95D] text-[#F4C95D]" />
                          {p.rating.toFixed(1)}
                        </span>
                        <span>·</span>
                        <span>{p.distanceMiles.toFixed(1)} mi</span>
                        <span>·</span>
                        <span className="font-bold text-[#1E776C]">{p.priceLabel}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <Card className="flex items-center gap-3.5">
              <AvatarBadge
                initials={selectedProvider.initials}
                color={selectedProvider.avatarColor}
                size={48}
              />
              <div className="min-w-0">
                <div className="text-[17px] font-extrabold text-[#1F2937] truncate">
                  {selectedProvider.name}
                </div>
                <div className="text-[14px] text-[#6B7280]">
                  {selectedProvider.borough} · {selectedProvider.priceLabel}
                </div>
              </div>
            </Card>
          )}

          <Button onClick={() => setStep(1)}>{t.next}</Button>
        </div>
      )}

      {/* STEP 2: Add child note */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <label htmlFor="booking-child-note" className="text-[17px] font-extrabold text-[#1F2937]">
              {t.addChildNote}
            </label>
            <textarea
              id="booking-child-note"
              rows={4}
              value={childNote}
              onChange={(e) => setChildNote(e.target.value)}
              placeholder={t.childNotePlaceholder}
              className="w-full p-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[16px] text-[#1F2937]"
            />
          </Card>
          <Button onClick={() => setStep(2)}>{t.next}</Button>
        </div>
      )}

      {/* STEP 3: Confirm */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3.5">
            <div className="flex items-center gap-3.5">
              <AvatarBadge
                initials={selectedProvider.initials}
                color={selectedProvider.avatarColor}
                size={52}
              />
              <div>
                <div className="text-[18px] font-extrabold text-[#1F2937]">
                  {selectedProvider.name}
                </div>
                <div className="text-[14px] font-bold text-[#1E776C]">
                  {t.verified} · {selectedProvider.priceLabel}
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-[#F1EDE3] flex items-center gap-2 text-[15px] font-bold text-[#1F2937] tabular-nums">
              <Clock className="w-4 h-4 text-[#1E776C]" />
              <span>
                {selectedDate} · {selectedTime}
              </span>
            </div>
            {childNote.trim() && (
              <div className="pt-3 border-t border-[#F1EDE3]">
                <div className="text-[13px] font-bold text-[#6B7280]">{t.addChildNote}</div>
                <p className="text-[15px] text-[#1F2937] mt-0.5">{childNote}</p>
              </div>
            )}
          </Card>

          <Button onClick={handleConfirm}>{t.confirmBooking}</Button>
        </div>
      )}
    </div>
  );
}
