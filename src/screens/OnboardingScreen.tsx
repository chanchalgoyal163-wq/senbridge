import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Users, HeartHandshake } from 'lucide-react';
import type { ChildProfile, LanguageCode, LondonBorough, NeedKey, UserRole } from '../types';
import { getTranslation } from '../i18n/translations';
import { LONDON_BOROUGHS } from '../data/providers';
import { Button, Card, Chip, ProgressDots, SenbridgeLogo } from '../components/ui';

interface OnboardingScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  onComplete: (updated: ChildProfile, targetRole: UserRole) => void;
  onOpenLanguage: () => void;
}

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

function WelcomeIllustration() {
  return (
    <svg
      viewBox="0 0 280 170"
      fill="none"
      className="w-full max-w-[260px] mx-auto my-2"
      aria-hidden="true"
    >
      <circle cx="140" cy="88" r="74" fill="#F4C95D" fillOpacity="0.22" />
      <circle cx="215" cy="46" r="18" fill="#F4C95D" fillOpacity="0.6" />
      <path
        d="M36 124C74 62 206 62 244 124"
        stroke="#2A9D8F"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M78 124V96M140 124V80M202 124V96"
        stroke="#2A9D8F"
        strokeWidth="6"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M28 134H252"
        stroke="#2A9D8F"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="118" cy="56" r="11" fill="#1F2937" />
      <path d="M105 80C105 71 131 71 131 80" fill="#2A9D8F" />
      <circle cx="164" cy="64" r="9" fill="#1F2937" />
      <path d="M153 84C153 76 175 76 175 84" fill="#F4C95D" />
    </svg>
  );
}

export function OnboardingScreen({
  lang,
  profile,
  onComplete,
}: OnboardingScreenProps) {
  const t = getTranslation(lang);
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<UserRole>(profile.role || 'parent');
  const [parentName, setParentName] = useState(profile.parentName || 'Sarah');
  const [nickname, setNickname] = useState(profile.nickname || 'Leo');
  const [age, setAge] = useState(profile.age || 7);
  const [needs, setNeeds] = useState<NeedKey[]>(profile.needs.length ? profile.needs : ['autism']);
  const [borough, setBorough] = useState<LondonBorough>(profile.borough || 'Tower Hamlets');

  const toggleNeed = (need: NeedKey) => {
    setNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const finish = () => {
    onComplete(
      {
        parentName: parentName.trim() || 'Sarah',
        nickname: nickname.trim() || 'Leo',
        age,
        needs: needs.length ? needs : ['autism'],
        borough,
        role,
        onboardingCompleted: true,
      },
      role
    );
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col justify-between px-6 py-5">
      <div className="flex items-center justify-between mb-4">
        <ProgressDots total={4} current={step} />
        <button
          type="button"
          onClick={finish}
          className="min-h-[44px] px-3 text-[15px] font-bold text-[#6B7280] hover:text-[#1F2937] cursor-pointer"
        >
          {t.skip}
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {step === 0 && (
          <div className="text-center flex flex-col items-center gap-4">
            <SenbridgeLogo />
            <h1 className="text-[26px] font-extrabold text-[#1F2937] leading-snug max-w-[280px]">
              {t.tagline}
            </h1>
            <WelcomeIllustration />
            <div className="w-full mt-2">
              <Button onClick={() => setStep(1)}>{t.getStarted}</Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h1 className="text-[24px] font-extrabold text-[#1F2937]">{t.whoAreYou}</h1>
            <div className="flex flex-col gap-3">
              {(
                [
                  {
                    id: 'parent' as UserRole,
                    title: t.roleParent,
                    desc: t.roleParentDesc,
                    icon: <Users className="w-6 h-6 text-[#1E776C]" />,
                  },
                  {
                    id: 'provider' as UserRole,
                    title: t.roleProvider,
                    desc: t.roleProviderDesc,
                    icon: <Sparkles className="w-6 h-6 text-[#1E776C]" />,
                  },
                  {
                    id: 'volunteer' as UserRole,
                    title: t.roleVolunteer,
                    desc: t.roleVolunteerDesc,
                    icon: <HeartHandshake className="w-6 h-6 text-[#1E776C]" />,
                  },
                ]
              ).map((item) => {
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    aria-pressed={active}
                    className={`w-full text-left p-5 rounded-[20px] flex items-center gap-4 transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-2 border-[#2A9D8F] shadow-[0_6px_20px_rgba(42,157,143,0.14)]'
                        : 'bg-white border border-[#EAE6DC] shadow-[0_3px_12px_rgba(31,41,55,0.04)]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#2A9D8F]/12 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-[18px] font-bold text-[#1F2937]">{item.title}</div>
                      <div className="text-[14px] text-[#6B7280]">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-2">
              <Button onClick={() => setStep(role === 'parent' ? 2 : 3)}>{t.next}</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h1 className="text-[24px] font-extrabold text-[#1F2937]">{t.aboutYourChild}</h1>
            <Card className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[14px] font-bold text-[#6B7280]">{t.yourName}</span>
                  <input
                    type="text"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    className="h-12 px-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[16px] font-semibold text-[#1F2937]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[14px] font-bold text-[#6B7280]">{t.childNickname}</span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="h-12 px-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[16px] font-semibold text-[#1F2937]"
                  />
                </label>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label htmlFor="child-age-slider" className="text-[14px] font-bold text-[#6B7280]">
                    {t.childAge}
                  </label>
                  <span className="text-[16px] font-extrabold text-[#1E776C] tabular-nums">
                    {age} {t.yearsOld}
                  </span>
                </div>
                <input
                  id="child-age-slider"
                  type="range"
                  min={2}
                  max={25}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full accent-[#2A9D8F] h-2 cursor-pointer"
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
            </Card>
            <Button onClick={() => setStep(3)}>{t.next}</Button>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h1 className="text-[24px] font-extrabold text-[#1F2937]">{t.whereAreYou}</h1>
            <p className="text-[15px] text-[#6B7280] -mt-2">{t.chooseBorough}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {LONDON_BOROUGHS.map((b) => {
                const active = borough === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBorough(b)}
                    aria-pressed={active}
                    className={`min-h-[50px] px-3 py-2.5 rounded-[16px] text-[15px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2A9D8F] text-white shadow-[0_4px_12px_rgba(42,157,143,0.22)]'
                        : 'bg-white text-[#1F2937] border border-[#E6E2D8] hover:border-[#2A9D8F]'
                    }`}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
            <div className="mt-2">
              <Button onClick={finish}>{t.allSet}</Button>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#6B7280]">
        <ShieldCheck className="w-4 h-4 text-[#1E776C]" aria-hidden="true" />
        <span>{t.dataStaysOnDevice}</span>
      </div>
    </div>
  );
}
