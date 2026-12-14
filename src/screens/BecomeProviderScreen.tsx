import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Star,
  Upload,
  XCircle,
} from 'lucide-react';
import type {
  LanguageCode,
  LondonBorough,
  NeedKey,
  ProviderDocUpload,
  ProviderProfile,
} from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { LONDON_BOROUGHS } from '../data/providers';
import { calculateProfileCompleteness } from '../utils/senbridgeLogic';
import { improveProviderBioAi, parseProviderDocAi } from '../services/aiClient';
import {
  AvatarBadge,
  BackHeader,
  Button,
  Card,
  Chip,
  ProgressDots,
} from '../components/ui';

const ROLES: ProviderProfile['role'][] = [
  'Tutor',
  'Carer',
  'Specialist',
  'Club',
  'Interpreter',
];

const NEED_KEYS: NeedKey[] = [
  'autism',
  'adhd',
  'speech',
  'dyslexia',
  'physical',
  'sensory',
  'emotional',
  'learning',
];

const AGE_GROUPS = ['2–4', '5–11', '12–16', '17–25'];
const AVAIL_SLOTS = ['Weekday mornings', 'After school', 'Weekends', 'School holidays'];
const LANGUAGES_LIST = ['English', 'Turkish', 'Polish', 'Bengali', 'Spanish', 'Hindi', 'Urdu', 'Mandarin'];
const DOC_BOXES: { type: ProviderDocUpload['type']; label: string }[] = [
  { type: 'qualifications', label: 'Qualifications' },
  { type: 'dbs', label: 'Enhanced DBS' },
  { type: 'firstAid', label: 'First aid' },
  { type: 'references', label: 'References' },
];

export function BecomeProviderScreen({
  lang,
  profile,
  onSaveProfile,
  onOpenDashboard,
  onBack,
}: {
  lang: LanguageCode;
  profile: ProviderProfile;
  onSaveProfile: (next: ProviderProfile) => void;
  onOpenDashboard: () => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const langOption = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [draft, setDraft] = useState<ProviderProfile>(profile);
  const [improvingBio, setImprovingBio] = useState(false);
  const [parsingDoc, setParsingDoc] = useState<string | null>(null);
  const [verifiedDone, setVerifiedDone] = useState(false);

  // Simulated 3-second verification transition
  useEffect(() => {
    if (step !== 4) return;
    setVerifiedDone(false);
    const timer = setTimeout(() => {
      setVerifiedDone(true);
      onSaveProfile({ ...draft, registered: true, verified: true });
    }, 3000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const toggleItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleImproveBio = async () => {
    setImprovingBio(true);
    try {
      const { improvedBio } = await improveProviderBioAi({
        bio: draft.bio,
        role: draft.role,
        needs: draft.needsSupported,
        languageName: langOption.englishName,
      });
      setDraft((prev) => ({ ...prev, bio: improvedBio }));
    } catch {
      // keep existing bio cleanly
    } finally {
      setImprovingBio(false);
    }
  };

  const handleDocUpload = async (
    docType: ProviderDocUpload['type'],
    file?: File
  ) => {
    const fileName = file?.name || `${docType}_certificate_2026.pdf`;
    setParsingDoc(docType);

    let fileBase64: string | undefined;
    let mimeType: string | undefined;
    if (file && file.type.startsWith('image/')) {
      fileBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const s = String(reader.result || '');
          resolve(s.includes(',') ? s.split(',')[1] : '');
        };
        reader.readAsDataURL(file);
      });
      mimeType = file.type;
    }

    try {
      const parsed = await parseProviderDocAi({
        docType,
        fileName,
        fileBase64,
        mimeType,
        providerName: draft.name || 'Alex Morgan',
      });
      const entry: ProviderDocUpload = {
        type: docType,
        fileName,
        extractedName: parsed.extractedName,
        extractedDate: parsed.extractedDate,
        confirmed: true,
      };
      setDraft((prev) => ({
        ...prev,
        documents: [...prev.documents.filter((d) => d.type !== docType), entry],
      }));
    } catch {
      const fallbackEntry: ProviderDocUpload = {
        type: docType,
        fileName,
        extractedName: draft.name || 'Alex Morgan',
        extractedDate: '12 Jan 2026',
        confirmed: true,
      };
      setDraft((prev) => ({
        ...prev,
        documents: [...prev.documents.filter((d) => d.type !== docType), fallbackEntry],
      }));
    } finally {
      setParsingDoc(null);
    }
  };

  const initials = (draft.name.trim() || 'SB')
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Verification Screen
  if (step === 4) {
    return (
      <div className="px-6 py-12 flex flex-col items-center text-center gap-5">
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center ${
            verifiedDone ? 'bg-[#2A9D8F]/15' : 'bg-[#F4C95D]/30'
          }`}
        >
          {verifiedDone ? (
            <CheckCircle2 className="w-12 h-12 text-[#2A9D8F]" />
          ) : (
            <Clock className="w-10 h-10 text-[#1F2937]" />
          )}
        </div>

        <h1 className="text-[24px] font-extrabold text-[#1F2937]">
          {verifiedDone ? t.verifiedBySenbridge : t.pendingVerification}
        </h1>

        <p className="text-[15px] text-[#6B7280] max-w-[290px]">
          {verifiedDone
            ? 'Families in your London boroughs can now find and book your verified profile.'
            : 'Checking your Enhanced DBS, qualifications, and references…'}
        </p>

        {verifiedDone && (
          <Button onClick={onOpenDashboard}>{t.openDashboard}</Button>
        )}
      </div>
    );
  }

  const stepTitles = [t.providerStep1, t.providerStep2, t.providerStep3, t.providerStep4];

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader
        title={stepTitles[step]}
        onBack={step === 0 ? onBack : () => setStep((s) => (s - 1) as 0 | 1 | 2)}
        backLabel={t.back}
      />

      <div className="-mt-3">
        <ProgressDots total={4} current={step} />
      </div>

      {/* STEP 1: You */}
      {step === 0 && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <AvatarBadge initials={initials} color={draft.avatarColor} size={56} />
              <div className="flex gap-2">
                {['#2A9D8F', '#457B9D', '#E76F51', '#6D597A'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    aria-label={`Avatar colour ${col}`}
                    onClick={() => setDraft({ ...draft, avatarColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-9 h-9 rounded-full cursor-pointer ${
                      draft.avatarColor === col ? 'ring-3 ring-offset-2 ring-[#1F2937]' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-bold text-[#6B7280]">Full name</span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Dr Priya Patel"
                className="h-12 px-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-semibold"
              />
            </label>

            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">Role</div>
              <div className="flex flex-wrap gap-2">
                {ROLES.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    selected={draft.role === r}
                    onClick={() => setDraft({ ...draft, role: r })}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">Boroughs</div>
              <div className="flex flex-wrap gap-2">
                {LONDON_BOROUGHS.slice(0, 6).map((b: LondonBorough) => (
                  <Chip
                    key={b}
                    label={b}
                    selected={draft.boroughs.includes(b)}
                    onClick={() =>
                      setDraft({ ...draft, boroughs: toggleItem(draft.boroughs, b) })
                    }
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.languagesSpoken}</div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES_LIST.map((l) => (
                  <Chip
                    key={l}
                    label={l}
                    selected={draft.languages.includes(l)}
                    onClick={() =>
                      setDraft({ ...draft, languages: toggleItem(draft.languages, l) })
                    }
                  />
                ))}
              </div>
            </div>
          </Card>

          <Button
            onClick={() => {
              if (!draft.name.trim()) {
                setDraft((prev) => ({ ...prev, name: 'Alex Morgan' }));
              }
              setStep(1);
            }}
          >
            {t.next}
          </Button>
        </div>
      )}

      {/* STEP 2: Experience + Improve with AI */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.needsSupported}</div>
              <div className="flex flex-wrap gap-2">
                {NEED_KEYS.map((n) => (
                  <Chip
                    key={n}
                    label={t.needs[n]}
                    selected={draft.needsSupported.includes(n)}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        needsSupported: toggleItem(draft.needsSupported, n),
                      })
                    }
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">Age groups</div>
              <div className="flex flex-wrap gap-2">
                {AGE_GROUPS.map((ag) => (
                  <Chip
                    key={ag}
                    label={ag}
                    selected={draft.ageGroups.includes(ag)}
                    onClick={() =>
                      setDraft({ ...draft, ageGroups: toggleItem(draft.ageGroups, ag) })
                    }
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="provider-bio" className="text-[14px] font-bold text-[#6B7280]">
                  Short bio
                </label>
                <button
                  type="button"
                  onClick={handleImproveBio}
                  disabled={improvingBio}
                  className="min-h-[40px] px-3 rounded-[12px] bg-[#F4C95D]/35 text-[13px] font-extrabold text-[#1F2937] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{improvingBio ? t.thinking : t.improveWithAi}</span>
                </button>
              </div>
              <textarea
                id="provider-bio"
                rows={4}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                placeholder="Tell parents about your experience and calm approach…"
                className="w-full p-3.5 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] text-[15px]"
              />
            </div>
          </Card>

          <Button onClick={() => setStep(2)}>{t.next}</Button>
        </div>
      )}

      {/* STEP 3: Rates & hours */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[14px] font-bold text-[#6B7280]">Hourly rate (£)</span>
                <input
                  type="number"
                  min={0}
                  value={draft.hourlyRate}
                  onChange={(e) => setDraft({ ...draft, hourlyRate: Number(e.target.value) })}
                  className="h-12 px-3 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-bold tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[14px] font-bold text-[#6B7280]">Discounted (£)</span>
                <input
                  type="number"
                  min={0}
                  value={draft.discountedRate}
                  onChange={(e) => setDraft({ ...draft, discountedRate: Number(e.target.value) })}
                  className="h-12 px-3 rounded-[14px] bg-[#FAF8F3] border border-[#E5E0D5] font-bold tabular-nums"
                />
              </label>
            </div>

            <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
              <span className="text-[15px] font-bold text-[#1F2937]">Free first session</span>
              <input
                type="checkbox"
                checked={draft.freeFirstSession}
                onChange={(e) => setDraft({ ...draft, freeFirstSession: e.target.checked })}
                className="w-5 h-5 accent-[#2A9D8F]"
              />
            </label>

            <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
              <span className="text-[15px] font-bold text-[#1F2937]">Short-notice meeting childcare</span>
              <input
                type="checkbox"
                checked={draft.shortNoticeChildcare}
                onChange={(e) => setDraft({ ...draft, shortNoticeChildcare: e.target.checked })}
                className="w-5 h-5 accent-[#2A9D8F]"
              />
            </label>

            <div>
              <div className="text-[14px] font-bold text-[#6B7280] mb-2">Weekly availability</div>
              <div className="flex flex-wrap gap-2">
                {AVAIL_SLOTS.map((slot) => (
                  <Chip
                    key={slot}
                    label={slot}
                    selected={draft.availability.includes(slot)}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        availability: toggleItem(draft.availability, slot),
                      })
                    }
                  />
                ))}
              </div>
            </div>
          </Card>

          <Button onClick={() => setStep(3)}>{t.next}</Button>
        </div>
      )}

      {/* STEP 4: Documents with Gemini auto-fill */}
      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            {DOC_BOXES.map((box) => {
              const uploaded = draft.documents.find((d) => d.type === box.type);
              const isParsing = parsingDoc === box.type;
              return (
                <Card
                  key={box.type}
                  className="p-4 border-2 border-dashed border-[#2A9D8F]/45 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[16px] font-extrabold text-[#1F2937]">{box.label}</span>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[44px] px-3 rounded-[12px] bg-[#FAF8F3] border border-[#E5E0D5] text-[13px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4 text-[#1E776C]" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleDocUpload(box.type, f);
                          }}
                        />
                      </label>
                      {!uploaded && (
                        <button
                          type="button"
                          onClick={() => handleDocUpload(box.type)}
                          className="min-h-[44px] px-3 rounded-[12px] bg-[#2A9D8F]/12 text-[13px] font-bold text-[#1E776C] cursor-pointer"
                        >
                          Sample
                        </button>
                      )}
                    </div>
                  </div>

                  {isParsing && (
                    <div className="text-[14px] font-bold text-[#1E776C]">{t.thinking}</div>
                  )}

                  {uploaded && !isParsing && (
                    <div className="bg-[#F2FAF9] rounded-[12px] p-3 text-[13px] text-[#1F2937] flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold">✅ {uploaded.fileName}</div>
                        <div className="text-[#4B5563]">
                          Name: <strong>{uploaded.extractedName}</strong> · Date:{' '}
                          <strong>{uploaded.extractedDate}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <Button
            onClick={() => {
              onSaveProfile({ ...draft, registered: true, verified: false });
              setStep(4);
            }}
          >
            Submit for verification
          </Button>
        </div>
      )}
    </div>
  );
}

/* ========================================================================
   PROVIDER DASHBOARD
   ======================================================================== */
export function ProviderDashboardScreen({
  lang,
  profile,
  onRespondRequest,
  onEditProfile,
  onBack,
}: {
  lang: LanguageCode;
  profile: ProviderProfile;
  onRespondRequest: (reqId: string, status: 'accepted' | 'declined') => void;
  onEditProfile: () => void;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const completeness = calculateProfileCompleteness(profile);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - completeness / 100);

  const pending = profile.requests.filter((r) => r.status === 'pending');
  const upcoming = profile.requests.filter((r) => r.status === 'accepted');

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.providerDashboard} onBack={onBack} backLabel={t.back} />

      {/* Summary Metrics + Completeness Ring */}
      <Card className="p-5 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-[14px] font-extrabold text-[#1E776C]">
            {profile.verified ? t.verifiedBySenbridge : t.pendingVerification}
          </div>
          <div className="text-[28px] font-extrabold text-[#1F2937] tabular-nums leading-tight">
            £{profile.earnings}
          </div>
          <div className="text-[14px] text-[#6B7280] flex items-center gap-1.5 tabular-nums">
            <Star className="w-4 h-4 fill-[#F4C95D] text-[#F4C95D]" />
            <span className="font-bold text-[#1F2937]">{profile.rating.toFixed(1)}</span>
            <span>· This month</span>
          </div>
        </div>

        <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r={radius} stroke="#EFECE3" strokeWidth="6" fill="none" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="#2A9D8F"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              fill="none"
            />
          </svg>
          <span className="absolute text-[13px] font-extrabold text-[#1F2937] tabular-nums">
            {completeness}%
          </span>
        </div>
      </Card>

      {/* Incoming Requests */}
      <div className="flex flex-col gap-2.5">
        <h2 className="text-[18px] font-extrabold text-[#1F2937]">
          New requests ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <Card className="p-4 text-[15px] text-[#6B7280]">No pending requests right now.</Card>
        ) : (
          pending.map((req) => (
            <Card key={req.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[16px] font-extrabold text-[#1F2937]">
                    {req.parentName} · Age {req.childAge}
                  </div>
                  <div className="text-[14px] text-[#1E776C] font-bold">
                    {req.needLabel} · {req.date} {req.time}
                  </div>
                </div>
                <span className="text-[16px] font-extrabold text-[#1F2937] tabular-nums">
                  £{req.amount}
                </span>
              </div>
              <p className="text-[14px] text-[#6B7280]">{req.note}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onRespondRequest(req.id, 'accepted')}
                  className="min-h-[44px] rounded-[14px] bg-[#2A9D8F] text-white font-bold text-[15px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Accept</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRespondRequest(req.id, 'declined')}
                  className="min-h-[44px] rounded-[14px] border border-[#E5E0D5] text-[#6B7280] font-bold text-[15px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Decline</span>
                </button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Upcoming Sessions */}
      {upcoming.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <h2 className="text-[18px] font-extrabold text-[#1F2937]">
            Upcoming sessions ({upcoming.length})
          </h2>
          {upcoming.map((s) => (
            <Card key={s.id} className="p-4 flex items-center justify-between">
              <div>
                <div className="text-[16px] font-extrabold text-[#1F2937]">{s.parentName}</div>
                <div className="text-[14px] text-[#6B7280] tabular-nums">
                  {s.date} · {s.time}
                </div>
              </div>
              <span className="text-[15px] font-extrabold text-[#1E776C] tabular-nums">
                £{s.amount}
              </span>
            </Card>
          ))}
        </div>
      )}

      <Button variant="secondary" onClick={onEditProfile}>
        Edit provider profile
      </Button>
    </div>
  );
}
