import React, { useState } from 'react';
import {
  Accessibility,
  Baby,
  Briefcase,
  Calendar,
  ChevronRight,
  Download,
  Globe,
  Heart,
  HelpCircle,
  Info,
  Shield,
  Trash2,
} from 'lucide-react';
import type {
  AccessibilitySettings,
  AppScreen,
  Booking,
  ChildProfile,
  LanguageCode,
  LondonBorough,
  NeedKey,
  ProviderListing,
  ProviderProfile,
} from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { LONDON_BOROUGHS, PROVIDERS } from '../data/providers';
import {
  AvatarBadge,
  BackHeader,
  Button,
  Card,
  Chip,
  EmptyState,
} from '../components/ui';

const NEED_KEYS: NeedKey[] = [
  'autism',
  'adhd',
  'speech',
  'dyslexia',
  'physical',
  'sensory',
  'emotional',
  'learning',
  'other',
];

/* ========================================================================
   ME MENU SCREEN
   ======================================================================== */
export function MeScreen({
  lang,
  providerProfile,
  bookingsCount,
  savedCount,
  onNavigate,
  onOpenLanguage,
  onBackHome,
}: {
  lang: LanguageCode;
  providerProfile: ProviderProfile;
  bookingsCount: number;
  savedCount: number;
  onNavigate: (screen: AppScreen) => void;
  onOpenLanguage: () => void;
  onBackHome: () => void;
}) {
  const t = getTranslation(lang);
  const currentLang = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  const rows: {
    id: string;
    label: string;
    meta?: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'myChild',
      label: t.myChild,
      icon: <Baby className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('myChild'),
    },
    {
      id: 'myBookings',
      label: t.myBookings,
      meta: bookingsCount > 0 ? String(bookingsCount) : undefined,
      icon: <Calendar className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('myBookings'),
    },
    {
      id: 'saved',
      label: t.savedItems,
      meta: savedCount > 0 ? String(savedCount) : undefined,
      icon: <Heart className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('saved'),
    },
    {
      id: 'language',
      label: t.languageLabel,
      meta: `${currentLang.flag} ${currentLang.nativeName}`,
      icon: <Globe className="w-5 h-5 text-[#1E776C]" />,
      onClick: onOpenLanguage,
    },
    {
      id: 'accessibility',
      label: t.accessibilityLabel,
      icon: <Accessibility className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('accessibility'),
    },
    {
      id: 'provider',
      label: providerProfile.registered ? t.providerDashboard : t.becomeProvider,
      meta: providerProfile.verified ? '✅' : undefined,
      icon: <Briefcase className="w-5 h-5 text-[#1E776C]" />,
      onClick: () =>
        onNavigate(providerProfile.registered ? 'providerDashboard' : 'becomeProvider'),
    },
    {
      id: 'why',
      label: t.whySenbridge,
      icon: <HelpCircle className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('whySenbridge'),
    },
    {
      id: 'about',
      label: t.aboutBusiness,
      icon: <Info className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('about'),
    },
    {
      id: 'privacy',
      label: t.privacyData,
      icon: <Shield className="w-5 h-5 text-[#1E776C]" />,
      onClick: () => onNavigate('privacy'),
    },
  ];

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.meTitle} onBack={onBackHome} backLabel={t.back} />
      <Card className="p-2 divide-y divide-[#F1EDE3]">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={row.onClick}
            className="w-full min-h-[54px] px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F3] rounded-[14px] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#2A9D8F]/12 flex items-center justify-center shrink-0">
                {row.icon}
              </span>
              <span className="text-[16px] font-bold text-[#1F2937] truncate">{row.label}</span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {row.meta && (
                <span className="text-[14px] font-semibold text-[#6B7280] tabular-nums">
                  {row.meta}
                </span>
              )}
              <ChevronRight className="w-5 h-5 text-[#9CA3AF]" />
            </span>
          </button>
        ))}
      </Card>
    </div>
  );
}

/* ========================================================================
   MY CHILD EDITOR
   ======================================================================== */
export function MyChildScreen({
  lang,
  profile,
  onSave,
  onBack,
}: {
  lang: LanguageCode;
  profile: ChildProfile;
  onSave: (p: ChildProfile) => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const [parentName, setParentName] = useState(profile.parentName);
  const [nickname, setNickname] = useState(profile.nickname);
  const [age, setAge] = useState(profile.age);
  const [needs, setNeeds] = useState<NeedKey[]>(profile.needs);
  const [borough, setBorough] = useState<LondonBorough>(profile.borough);
  const [savedToast, setSavedToast] = useState(false);

  const toggleNeed = (n: NeedKey) =>
    setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.myChild} onBack={onBack} backLabel={t.back} />
      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-bold text-[#6B7280]">{t.yourName}</span>
            <input
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="h-12 px-3 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-semibold"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-bold text-[#6B7280]">{t.childNickname}</span>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="h-12 px-3 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-semibold"
            />
          </label>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-[14px] font-bold text-[#6B7280]">{t.childAge}</span>
            <span className="font-extrabold text-[#1E776C] tabular-nums">
              {age} {t.yearsOld}
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={25}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full accent-[#2A9D8F]"
          />
        </div>

        <div>
          <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.selectNeeds}</div>
          <div className="flex flex-wrap gap-2">
            {NEED_KEYS.map((n) => (
              <Chip
                key={n}
                label={t.needs[n]}
                selected={needs.includes(n)}
                onClick={() => toggleNeed(n)}
              />
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[14px] font-bold text-[#6B7280]">{t.boroughLabel}</span>
          <select
            value={borough}
            onChange={(e) => setBorough(e.target.value as LondonBorough)}
            className="h-12 px-3 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-semibold"
          >
            {LONDON_BOROUGHS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {savedToast && (
        <div className="text-center text-[15px] font-bold text-[#1E776C]">Saved ✅</div>
      )}

      <Button
        onClick={() => {
          onSave({
            ...profile,
            parentName: parentName.trim() || 'Sarah',
            nickname: nickname.trim() || 'Leo',
            age,
            needs: needs.length ? needs : ['autism'],
            borough,
          });
          setSavedToast(true);
          setTimeout(() => setSavedToast(false), 1800);
        }}
      >
        {t.save}
      </Button>
    </div>
  );
}

/* ========================================================================
   MY BOOKINGS SCREEN
   ======================================================================== */
export function MyBookingsScreen({
  lang,
  bookings,
  onCancelBooking,
  onRescheduleBooking,
  onFindHelp,
  onBack,
}: {
  lang: LanguageCode;
  bookings: Booking[];
  onCancelBooking: (id: string) => void;
  onRescheduleBooking: (id: string, newDate: string, newTime: string) => void;
  onFindHelp: () => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.myBookings} onBack={onBack} backLabel={t.back} />

      {bookings.length === 0 ? (
        <EmptyState
          emoji="📅"
          title="No bookings yet"
          actionLabel={t.tileBookHelp}
          onAction={onFindHelp}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {bookings.map((b) => (
            <Card key={b.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[17px] font-extrabold text-[#1F2937]">
                    {b.providerName}
                  </div>
                  <div className="text-[14px] text-[#6B7280] tabular-nums mt-0.5">
                    {b.date} · {b.timeSlot} · {b.priceLabel}
                  </div>
                </div>
                <span
                  className={`text-[13px] font-extrabold ${
                    b.status === 'confirmed' ? 'text-[#1E776C]' : 'text-[#E63946]'
                  }`}
                >
                  {b.status === 'confirmed' ? 'Confirmed ✅' : 'Cancelled'}
                </span>
              </div>

              {b.childNote && (
                <p className="text-[14px] text-[#4B5563] bg-[#FAF8F3] rounded-[12px] p-3">
                  {b.childNote}
                </p>
              )}

              {b.status === 'confirmed' && (
                <>
                  {rescheduleId === b.id ? (
                    <div className="flex flex-col gap-2 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        {['Fri 13 Mar · 10:00', 'Mon 16 Mar · 14:00'].map((slot) => {
                          const [d, time] = slot.split(' · ');
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                onRescheduleBooking(b.id, d, time);
                                setRescheduleId(null);
                              }}
                              className="min-h-[44px] px-2 rounded-[12px] bg-[#2A9D8F] text-white text-[13px] font-bold cursor-pointer"
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => setRescheduleId(null)}
                        className="text-[13px] font-bold text-[#6B7280] min-h-[40px] cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setRescheduleId(b.id)}
                        className="min-h-[44px] rounded-[14px] border-2 border-[#2A9D8F] text-[#1E776C] font-bold text-[14px] cursor-pointer"
                      >
                        {t.reschedule}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.id)}
                        className="min-h-[44px] rounded-[14px] border border-[#E5E0D5] text-[#E63946] font-bold text-[14px] cursor-pointer"
                      >
                        {t.cancelBooking}
                      </button>
                    </div>
                  )}
                </>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========================================================================
   SAVED PROVIDERS SCREEN
   ======================================================================== */
export function SavedScreen({
  lang,
  savedIds,
  onSelectProvider,
  onBrowse,
  onBack,
}: {
  lang: LanguageCode;
  savedIds: string[];
  onSelectProvider: (p: ProviderListing) => void;
  onBrowse: () => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const items = PROVIDERS.filter((p) => savedIds.includes(p.id));

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.savedItems} onBack={onBack} backLabel={t.back} />
      {items.length === 0 ? (
        <EmptyState
          emoji="💛"
          title="No saved services yet"
          actionLabel={t.tileFindSupport}
          onAction={onBrowse}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProvider(p)}
              className="w-full bg-white rounded-[20px] p-4 shadow-[0_4px_16px_rgba(31,41,55,0.05)] flex items-center gap-3.5 text-left cursor-pointer"
            >
              <AvatarBadge initials={p.initials} color={p.avatarColor} size={48} />
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-extrabold text-[#1F2937] truncate">{p.name}</div>
                <div className="text-[14px] text-[#6B7280]">
                  {p.borough} · {p.priceLabel}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9CA3AF]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========================================================================
   ACCESSIBILITY SCREEN
   ======================================================================== */
export function AccessibilityScreen({
  lang,
  settings,
  onChange,
  onBack,
}: {
  lang: LanguageCode;
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.accessibilityLabel} onBack={onBack} backLabel={t.back} />

      <Card className="flex flex-col gap-3">
        <div className="text-[17px] font-extrabold text-[#1F2937]">{t.textSizeLabel}</div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            aria-pressed={settings.textSize === 'normal'}
            onClick={() => onChange({ ...settings, textSize: 'normal' })}
            className={`h-14 rounded-[16px] font-bold text-[16px] cursor-pointer ${
              settings.textSize === 'normal'
                ? 'bg-[#2A9D8F] text-white'
                : 'bg-[#FAF8F3] text-[#1F2937] border border-[#E5E0D5]'
            }`}
          >
            {t.textNormal}
          </button>
          <button
            type="button"
            aria-pressed={settings.textSize === 'large'}
            onClick={() => onChange({ ...settings, textSize: 'large' })}
            className={`h-14 rounded-[16px] font-bold text-[19px] cursor-pointer ${
              settings.textSize === 'large'
                ? 'bg-[#2A9D8F] text-white'
                : 'bg-[#FAF8F3] text-[#1F2937] border border-[#E5E0D5]'
            }`}
          >
            {t.textLarge}
          </button>
        </div>
      </Card>

      <Card className="flex items-center justify-between gap-4">
        <div>
          <div className="text-[17px] font-extrabold text-[#1F2937]">{t.easyReadLabel}</div>
          <div className="text-[14px] text-[#6B7280] mt-0.5">{t.easyReadDesc}</div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.easyRead}
          onClick={() => onChange({ ...settings, easyRead: !settings.easyRead })}
          className={`w-14 h-8 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
            settings.easyRead ? 'bg-[#2A9D8F]' : 'bg-[#D5CFC2]'
          }`}
        >
          <span
            className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
              settings.easyRead ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </Card>
    </div>
  );
}

/* ========================================================================
   PRIVACY & MY DATA SCREEN
   ======================================================================== */
export function PrivacyScreen({
  lang,
  onDownloadData,
  onDeleteAllData,
  onBack,
}: {
  lang: LanguageCode;
  onDownloadData: () => void;
  onDeleteAllData: () => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.privacyData} onBack={onBack} backLabel={t.back} />

      <Card className="flex flex-col gap-2">
        <div className="text-[17px] font-extrabold text-[#1F2937]">🔒 {t.dataStaysOnDevice}</div>
        <p className="text-[15px] text-[#6B7280] leading-relaxed">
          Your child profile, bookings, and preferences are stored only in this browser. You can
          export or clear them any time.
        </p>
      </Card>

      <Button variant="secondary" onClick={onDownloadData}>
        <Download className="w-5 h-5" />
        <span>{t.downloadMyData}</span>
      </Button>

      {!confirmDelete ? (
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="w-full h-14 rounded-[18px] bg-white border-2 border-[#E63946] text-[#E63946] font-extrabold text-[17px] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-5 h-5" />
          <span>{t.deleteMyData}</span>
        </button>
      ) : (
        <Card className="bg-[#FFF6F6] border border-[#E63946]/40 flex flex-col gap-3">
          <p className="text-[15px] font-bold text-[#1F2937]">{t.deleteConfirmMsg}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              {t.cancel}
            </Button>
            <button
              type="button"
              onClick={onDeleteAllData}
              className="h-14 rounded-[18px] bg-[#E63946] text-white font-extrabold text-[16px] cursor-pointer"
            >
              {t.confirm}
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
