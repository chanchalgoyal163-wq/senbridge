import React, { useState } from 'react';
import { Calendar, Globe, Search, Sparkles, ChevronRight } from 'lucide-react';
import type { AppScreen, Booking, ChildProfile, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';

interface HomeScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  nextBooking: Booking | null;
  onSearchSubmit: (query: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenMeetingCare: () => void;
}

export function HomeScreen({
  lang,
  profile,
  nextBooking,
  onSearchSubmit,
  onNavigate,
  onOpenMeetingCare,
}: HomeScreenProps) {
  const t = getTranslation(lang);
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(query.trim());
  };

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      {/* Greeting */}
      <div>
        <h1 className="text-[24px] font-extrabold text-[#1F2937] leading-tight">
          {t.hiUser}
        </h1>
        <p className="text-[16px] text-[#6B7280] mt-0.5">{t.howCanWeHelp}</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} role="search">
        <div className="relative flex items-center">
          <Search
            className="w-5 h-5 text-[#6B7280] absolute left-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full h-[52px] pl-12 pr-4 rounded-[18px] bg-white text-[16px] text-[#1F2937] placeholder:text-[#6B7280] shadow-[0_4px_16px_rgba(31,41,55,0.05)] border border-[#ECE8DD]"
          />
        </div>
      </form>

      {/* 2x2 Big Calm Tiles */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigate('find')}
          className="bg-white rounded-[20px] p-4 min-h-[118px] shadow-[0_4px_20px_rgba(31,41,55,0.06)] flex flex-col items-start justify-between text-left transition-transform active:scale-[0.98] hover:border-[#2A9D8F] border border-transparent cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#2A9D8F]/14 flex items-center justify-center text-[#1E776C]">
            <Search className="w-5 h-5" />
          </span>
          <span className="text-[17px] font-extrabold text-[#1F2937] leading-tight">
            {t.tileFindSupport}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ask')}
          className="bg-white rounded-[20px] p-4 min-h-[118px] shadow-[0_4px_20px_rgba(31,41,55,0.06)] flex flex-col items-start justify-between text-left transition-transform active:scale-[0.98] hover:border-[#2A9D8F] border border-transparent cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#F4C95D]/35 flex items-center justify-center text-[#1F2937]">
            <Sparkles className="w-5 h-5" />
          </span>
          <span className="text-[17px] font-extrabold text-[#1F2937] leading-tight">
            {t.tileAskAi}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenMeetingCare}
          className="bg-white rounded-[20px] p-4 min-h-[118px] shadow-[0_4px_20px_rgba(31,41,55,0.06)] flex flex-col items-start justify-between text-left transition-transform active:scale-[0.98] hover:border-[#2A9D8F] border border-transparent cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#2A9D8F]/14 flex items-center justify-center text-[#1E776C]">
            <Calendar className="w-5 h-5" />
          </span>
          <span className="text-[17px] font-extrabold text-[#1F2937] leading-tight">
            {t.tileBookHelp}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('translate')}
          className="bg-white rounded-[20px] p-4 min-h-[118px] shadow-[0_4px_20px_rgba(31,41,55,0.06)] flex flex-col items-start justify-between text-left transition-transform active:scale-[0.98] hover:border-[#2A9D8F] border border-transparent cursor-pointer"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#F4C95D]/35 flex items-center justify-center text-[#1F2937]">
            <Globe className="w-5 h-5" />
          </span>
          <span className="text-[17px] font-extrabold text-[#1F2937] leading-tight">
            {t.tileTranslate}
          </span>
        </button>
      </div>

      {/* Compact Next Booking Card (only when a confirmed booking exists) */}
      {nextBooking && (
        <button
          type="button"
          onClick={() => onNavigate('myBookings')}
          className="w-full bg-white rounded-[18px] px-4 py-3.5 shadow-[0_4px_16px_rgba(31,41,55,0.06)] border border-[#2A9D8F]/25 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-[#1E776C]">{t.nextBooking}</div>
            <div className="text-[16px] font-extrabold text-[#1F2937] truncate">
              {nextBooking.providerName}
            </div>
            <div className="text-[14px] text-[#6B7280] tabular-nums">
              {nextBooking.date} · {nextBooking.timeSlot}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#6B7280] shrink-0" />
        </button>
      )}

      {/* Clean Small Links Row */}
      <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="min-h-[44px] px-2.5 rounded-[14px] text-[14px] font-bold text-[#1E776C] hover:bg-[#2A9D8F]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.linkCommunity}
        </button>
        <span className="text-[#D4CFC2]" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onNavigate('news')}
          className="min-h-[44px] px-2.5 rounded-[14px] text-[14px] font-bold text-[#1E776C] hover:bg-[#2A9D8F]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.linkNewsRights}
        </button>
        <span className="text-[#D4CFC2]" aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => onNavigate('volunteer')}
          className="min-h-[44px] px-2.5 rounded-[14px] text-[14px] font-bold text-[#1E776C] hover:bg-[#2A9D8F]/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.linkVolunteer}
        </button>
      </div>
    </div>
  );
}
