import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  CheckCircle2,
  Clock,
  GraduationCap,
  Heart,
  HeartHandshake,
  Palette,
  School,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import type {
  ChildProfile,
  FindFilters,
  LanguageCode,
  LondonBorough,
  NeedKey,
  ProviderCategory,
  ProviderListing,
  SmartMatchResult,
} from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { LONDON_BOROUGHS, PROVIDERS } from '../data/providers';
import { DEFAULT_FILTERS, filterProviders } from '../utils/senbridgeLogic';
import { smartMatchProvidersAi } from '../services/aiClient';
import {
  AvatarBadge,
  BackHeader,
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
} from '../components/ui';

const CATEGORY_META: {
  id: ProviderCategory;
  icon: React.ReactNode;
  tint: string;
}[] = [
  { id: 'clubs', icon: <Palette className="w-5 h-5" />, tint: 'bg-[#2A9D8F]/14 text-[#1E776C]' },
  { id: 'schools', icon: <School className="w-5 h-5" />, tint: 'bg-[#F4C95D]/35 text-[#1F2937]' },
  { id: 'carers', icon: <UserCheck className="w-5 h-5" />, tint: 'bg-[#2A9D8F]/14 text-[#1E776C]' },
  { id: 'tutors', icon: <GraduationCap className="w-5 h-5" />, tint: 'bg-[#F4C95D]/35 text-[#1F2937]' },
  { id: 'childcare', icon: <Clock className="w-5 h-5" />, tint: 'bg-[#2A9D8F]/14 text-[#1E776C]' },
  { id: 'events', icon: <CalendarHeart className="w-5 h-5" />, tint: 'bg-[#F4C95D]/35 text-[#1F2937]' },
  { id: 'volunteering', icon: <HeartHandshake className="w-5 h-5" />, tint: 'bg-[#2A9D8F]/14 text-[#1E776C]' },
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

const SPOKEN_LANGUAGES = ['English', 'Turkish', 'Polish', 'Bengali', 'Spanish', 'Hindi', 'Urdu', 'French', 'Mandarin'];

interface FindScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  initialCategory: ProviderCategory | null;
  initialSearch: string;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectProvider: (provider: ProviderListing) => void;
  onClearInitial: () => void;
  onBackHome: () => void;
}

export function FindScreen({
  lang,
  profile,
  initialCategory,
  initialSearch,
  savedIds,
  onToggleSave,
  onSelectProvider,
  onClearInitial,
  onBackHome,
}: FindScreenProps) {
  const t = getTranslation(lang);
  const currentLangOption = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  const [selectedCategory, setSelectedCategory] = useState<ProviderCategory | 'all' | null>(
    initialCategory ?? (initialSearch ? 'all' : null)
  );
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [filters, setFilters] = useState<FindFilters>(DEFAULT_FILTERS);
  const [draftFilters, setDraftFilters] = useState<FindFilters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const [smartMatches, setSmartMatches] = useState<Record<string, string> | null>(null);
  const [smartOrder, setSmartOrder] = useState<string[] | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  const filteredList = useMemo(() => {
    const cat = selectedCategory ?? 'all';
    const base = filterProviders(PROVIDERS, cat, filters, searchQuery);
    if (!smartOrder) return base;
    const rankMap = new Map(smartOrder.map((id, idx) => [id, idx]));
    return [...base].sort((a, b) => (rankMap.get(a.id) ?? 999) - (rankMap.get(b.id) ?? 999));
  }, [selectedCategory, filters, searchQuery, smartOrder]);

  const visibleList = showAll ? filteredList : filteredList.slice(0, 4);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.borough !== 'all') count++;
    if (filters.need !== 'all') count++;
    if (filters.age !== 'all') count++;
    if (filters.maxPrice !== 'all') count++;
    if (filters.language !== 'all') count++;
    if (filters.freeOrDiscounted) count++;
    if (filters.availableToday) count++;
    return count;
  }, [filters]);

  const handleCategoryPick = (cat: ProviderCategory) => {
    setSelectedCategory(cat);
    setSmartMatches(null);
    setSmartOrder(null);
    setMatchError(null);
    setShowAll(false);
  };

  const handleSmartMatch = async () => {
    if (filteredList.length === 0) return;
    setMatching(true);
    setMatchError(null);
    try {
      const { ranked } = await smartMatchProvidersAi({
        childProfile: profile,
        providers: filteredList,
        languageName: currentLangOption.englishName,
      });
      const reasonMap: Record<string, string> = {};
      const order: string[] = [];
      ranked.forEach((item: SmartMatchResult) => {
        reasonMap[item.id] = item.reason;
        order.push(item.id);
      });
      setSmartMatches(reasonMap);
      setSmartOrder(order);
    } catch {
      setMatchError(t.errorGeneric);
    } finally {
      setMatching(false);
    }
  };

  const resetToCategories = () => {
    setSelectedCategory(null);
    setSearchQuery('');
    setSmartMatches(null);
    setSmartOrder(null);
    setMatchError(null);
    onClearInitial();
  };

  // STEP 1: Categories Grid
  if (selectedCategory === null) {
    return (
      <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
        <BackHeader title={t.findTitle} onBack={onBackHome} backLabel={t.back} />

        <div className="relative flex items-center -mt-2">
          <Search className="w-5 h-5 text-[#6B7280] absolute left-4 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                setSelectedCategory('all');
              }
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full h-[50px] pl-12 pr-4 rounded-[18px] bg-white text-[16px] text-[#1F2937] border border-[#ECE8DD] shadow-[0_3px_14px_rgba(31,41,55,0.04)]"
          />
        </div>

        <p className="text-[15px] text-[#6B7280]">{t.findSubtitle}</p>

        <div className="grid grid-cols-2 gap-3">
          {CATEGORY_META.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryPick(cat.id)}
              className={`bg-white rounded-[20px] p-4 shadow-[0_4px_18px_rgba(31,41,55,0.05)] flex flex-col items-start gap-3 text-left transition-transform active:scale-[0.98] hover:border-[#2A9D8F] border border-transparent cursor-pointer ${
                idx === 6 ? 'col-span-2 flex-row items-center' : ''
              }`}
            >
              <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${cat.tint}`}>
                {cat.icon}
              </span>
              <span className="text-[16px] font-extrabold text-[#1F2937] leading-snug">
                {t.categories[cat.id]}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // STEP 2: Results List
  const pageTitle =
    selectedCategory === 'all' ? t.findTitle : t.categories[selectedCategory];

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader
        title={pageTitle}
        onBack={resetToCategories}
        backLabel={t.back}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setDraftFilters(filters);
              setFilterOpen(true);
            }}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-white border border-[#E5E1D6] text-[15px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#2A9D8F]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#1E776C]" />
            <span>
              {t.filterBtn}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>
        }
      />

      {/* Smart Match primary CTA */}
      <div className="-mt-2">
        <Button
          onClick={handleSmartMatch}
          disabled={matching || filteredList.length === 0}
          variant={smartMatches ? 'secondary' : 'primary'}
        >
          <span>
            {matching ? t.thinking : smartMatches ? t.bestMatchActive : t.bestMatchBtn}
          </span>
        </Button>
      </div>

      {matchError && (
        <Card className="bg-[#FFF6F6] border border-[#E63946]/30 flex items-center justify-between gap-3 py-3">
          <span className="text-[14px] font-semibold text-[#1F2937]">{matchError}</span>
          <button
            type="button"
            onClick={handleSmartMatch}
            className="min-h-[44px] px-3 font-bold text-[14px] text-[#1E776C] underline cursor-pointer shrink-0"
          >
            {t.tryAgain}
          </button>
        </Card>
      )}

      {/* Results Cards */}
      {filteredList.length === 0 ? (
        <EmptyState
          emoji="🔍"
          title={t.noResultsTitle}
          actionLabel={t.noResultsAction}
          onAction={() => {
            setFilters(DEFAULT_FILTERS);
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {visibleList.map((item) => {
            const matchReason = smartMatches?.[item.id];
            const isSaved = savedIds.includes(item.id);
            return (
              <Card key={item.id} className="p-4 flex flex-col gap-2.5">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectProvider(item)}
                    className="flex-1 flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
                  >
                    <AvatarBadge initials={item.initials} color={item.avatarColor} size={50} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-[17px] font-extrabold text-[#1F2937] truncate">
                          {item.name}
                        </h2>
                        {item.verified && (
                          <CheckCircle2
                            className="w-4 h-4 text-[#2A9D8F] shrink-0"
                            aria-label={t.verified}
                          />
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] text-[#6B7280] tabular-nums">
                        <span className="inline-flex items-center gap-1 font-bold text-[#1F2937]">
                          <Star className="w-3.5 h-3.5 fill-[#F4C95D] text-[#F4C95D]" />
                          {item.rating.toFixed(1)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.distanceMiles.toFixed(1)} mi</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#1F2937]">{item.priceLabel}</span>
                        {item.hasDiscount && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#1E776C]">{t.discount}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-label={isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                    className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-full text-[#6B7280] hover:bg-[#FAF8F3] cursor-pointer shrink-0"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        isSaved ? 'fill-[#E63946] text-[#E63946]' : 'text-[#9CA3AF]'
                      }`}
                    />
                  </button>
                </div>

                {matchReason && (
                  <div className="pt-2 border-t border-[#F1EDE3] text-[14px] font-semibold text-[#1E776C] flex items-start gap-1.5 leading-snug">
                    <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-[#2A9D8F]" aria-hidden="true" />
                    <span>{matchReason}</span>
                  </div>
                )}
              </Card>
            );
          })}

          {filteredList.length > 4 && (
            <Button
              variant="secondary"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? t.seeLess : `${t.seeMore} (${filteredList.length - 4})`}
            </Button>
          )}
        </div>
      )}

      {/* Filter Bottom Sheet */}
      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title={t.filterBtn}
      >
        <div className="flex flex-col gap-5">
          {/* Borough */}
          <div>
            <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.boroughLabel}</div>
            <div className="flex flex-wrap gap-2">
              <Chip
                label={t.allOption}
                selected={draftFilters.borough === 'all'}
                onClick={() => setDraftFilters({ ...draftFilters, borough: 'all' })}
              />
              {LONDON_BOROUGHS.slice(0, 6).map((b: LondonBorough) => (
                <Chip
                  key={b}
                  label={b}
                  selected={draftFilters.borough === b}
                  onClick={() => setDraftFilters({ ...draftFilters, borough: b })}
                />
              ))}
            </div>
          </div>

          {/* Need */}
          <div>
            <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.selectNeeds}</div>
            <div className="flex flex-wrap gap-2">
              <Chip
                label={t.allOption}
                selected={draftFilters.need === 'all'}
                onClick={() => setDraftFilters({ ...draftFilters, need: 'all' })}
              />
              {NEED_KEYS.map((n) => (
                <Chip
                  key={n}
                  label={t.needs[n]}
                  selected={draftFilters.need === n}
                  onClick={() => setDraftFilters({ ...draftFilters, need: n })}
                />
              ))}
            </div>
          </div>

          {/* Age & Max Price */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-bold text-[#6B7280]">{t.childAge}</span>
              <select
                value={draftFilters.age}
                onChange={(e) =>
                  setDraftFilters({
                    ...draftFilters,
                    age: e.target.value === 'all' ? 'all' : Number(e.target.value),
                  })
                }
                className="h-12 px-3 rounded-[14px] bg-white border border-[#E5E0D5] text-[15px] font-semibold"
              >
                <option value="all">{t.allOption}</option>
                {[3, 5, 7, 10, 13, 16].map((a) => (
                  <option key={a} value={a}>
                    {a} {t.yearsOld}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-bold text-[#6B7280]">{t.maxPrice}</span>
              <select
                value={draftFilters.maxPrice}
                onChange={(e) =>
                  setDraftFilters({
                    ...draftFilters,
                    maxPrice: e.target.value === 'all' ? 'all' : Number(e.target.value),
                  })
                }
                className="h-12 px-3 rounded-[14px] bg-white border border-[#E5E0D5] text-[15px] font-semibold"
              >
                <option value="all">{t.allOption}</option>
                <option value={0}>{t.free}</option>
                <option value={15}>≤ £15</option>
                <option value={25}>≤ £25</option>
                <option value={40}>≤ £40</option>
              </select>
            </label>
          </div>

          {/* Language spoken */}
          <div>
            <div className="text-[14px] font-bold text-[#6B7280] mb-2">{t.languagesSpoken}</div>
            <div className="flex flex-wrap gap-2">
              <Chip
                label={t.allOption}
                selected={draftFilters.language === 'all'}
                onClick={() => setDraftFilters({ ...draftFilters, language: 'all' })}
              />
              {SPOKEN_LANGUAGES.map((l) => (
                <Chip
                  key={l}
                  label={l}
                  selected={draftFilters.language === l}
                  onClick={() => setDraftFilters({ ...draftFilters, language: l })}
                />
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-2.5">
            <label className="flex items-center justify-between min-h-[44px] bg-white px-4 rounded-[14px] border border-[#EAE6DC] cursor-pointer">
              <span className="text-[15px] font-bold text-[#1F2937]">{t.freeOrDiscounted}</span>
              <input
                type="checkbox"
                checked={draftFilters.freeOrDiscounted}
                onChange={(e) =>
                  setDraftFilters({ ...draftFilters, freeOrDiscounted: e.target.checked })
                }
                className="w-5 h-5 accent-[#2A9D8F]"
              />
            </label>
            <label className="flex items-center justify-between min-h-[44px] bg-white px-4 rounded-[14px] border border-[#EAE6DC] cursor-pointer">
              <span className="text-[15px] font-bold text-[#1F2937]">{t.availableToday}</span>
              <input
                type="checkbox"
                checked={draftFilters.availableToday}
                onChange={(e) =>
                  setDraftFilters({ ...draftFilters, availableToday: e.target.checked })
                }
                className="w-5 h-5 accent-[#2A9D8F]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              variant="secondary"
              onClick={() => {
                setDraftFilters(DEFAULT_FILTERS);
                setFilters(DEFAULT_FILTERS);
                setFilterOpen(false);
              }}
            >
              {t.clear}
            </Button>
            <Button
              onClick={() => {
                setFilters(draftFilters);
                setFilterOpen(false);
              }}
            >
              {t.apply}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

/* ========================================================================
   PROVIDER DETAIL SCREEN (3 TABS: ABOUT · REVIEWS · BOOK)
   ======================================================================== */
interface ProviderDetailScreenProps {
  lang: LanguageCode;
  provider: ProviderListing;
  isSaved: boolean;
  onToggleSave: () => void;
  onBook: () => void;
  onBack: () => void;
}

export function ProviderDetailScreen({
  lang,
  provider,
  isSaved,
  onToggleSave,
  onBook,
  onBack,
}: ProviderDetailScreenProps) {
  const t = getTranslation(lang);
  const [tab, setTab] = useState<'about' | 'reviews' | 'book'>('about');

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader
        title={t.categories[provider.category]}
        onBack={onBack}
        backLabel={t.back}
        rightSlot={
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save provider'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white border border-[#EAE6DC] cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 ${
                isSaved ? 'fill-[#E63946] text-[#E63946]' : 'text-[#6B7280]'
              }`}
            />
          </button>
        }
      />

      {/* Profile Header Card */}
      <Card className="flex items-center gap-4">
        <AvatarBadge initials={provider.initials} color={provider.avatarColor} size={62} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[20px] font-extrabold text-[#1F2937] leading-tight">
              {provider.name}
            </h2>
          </div>
          <p className="text-[14px] text-[#6B7280] mt-0.5">{provider.shortTagline}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[14px] font-bold text-[#1F2937] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Star className="w-4 h-4 fill-[#F4C95D] text-[#F4C95D]" />
              {provider.rating.toFixed(1)} ({provider.reviewCount})
            </span>
            <span className="text-[#D4CFC2]">·</span>
            <span>{provider.borough}</span>
            <span className="text-[#D4CFC2]">·</span>
            <span className="text-[#1E776C]">{provider.priceLabel}</span>
          </div>
        </div>
      </Card>

      {/* 3-Tab Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFECE3] rounded-[16px]" role="tablist">
        {(
          [
            { id: 'about', label: t.aboutTab },
            { id: 'reviews', label: t.reviewsTab },
            { id: 'book', label: t.bookTab },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[44px] rounded-[13px] text-[15px] font-bold transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-white text-[#1F2937] shadow-sm'
                : 'text-[#6B7280] hover:text-[#1F2937]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'about' && (
        <div className="flex flex-col gap-3.5">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[15px] font-bold text-[#1E776C]">
              <ShieldCheck className="w-5 h-5" />
              <span>
                {t.verified} · {t.dbsChecked}
              </span>
            </div>
            <p className="text-[16px] text-[#1F2937] leading-relaxed">{provider.bio}</p>
            {provider.discountNote && (
              <div className="bg-[#F4C95D]/25 rounded-[14px] px-4 py-2.5 text-[14px] font-bold text-[#1F2937]">
                💛 {provider.discountNote}
              </div>
            )}
          </Card>

          <Card className="flex flex-col gap-3">
            <div>
              <div className="text-[13px] font-bold text-[#6B7280] mb-1">{t.qualifications}</div>
              <div className="text-[15px] font-semibold text-[#1F2937]">
                {provider.qualifications.join(' · ')}
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#F1EDE3]">
              <div className="text-[13px] font-bold text-[#6B7280] mb-1">{t.languagesSpoken}</div>
              <div className="text-[15px] font-semibold text-[#1F2937]">
                {provider.languages.join(' · ')}
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#F1EDE3]">
              <div className="text-[13px] font-bold text-[#6B7280] mb-1">{t.needsSupported}</div>
              <div className="text-[15px] font-semibold text-[#1F2937]">
                {provider.needsSupported.map((n) => t.needs[n]).join(' · ')}
              </div>
            </div>
          </Card>

          <Button onClick={onBook}>{t.bookSession}</Button>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="flex flex-col gap-3">
          {provider.reviews.map((rev) => (
            <Card key={rev.id} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[14px]">
                <span className="font-extrabold text-[#1F2937]">{rev.author}</span>
                <span className="text-[#6B7280]">{rev.date}</span>
              </div>
              <div className="text-[14px] text-[#F4C95D]" aria-label={`${rev.rating} out of 5 stars`}>
                {'★'.repeat(rev.rating)}
              </div>
              <p className="text-[16px] text-[#1F2937]">{rev.comment}</p>
            </Card>
          ))}
          <Button onClick={onBook}>{t.bookSession}</Button>
        </div>
      )}

      {tab === 'book' && (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[16px] font-bold text-[#1F2937]">
            <BookOpen className="w-5 h-5 text-[#1E776C]" />
            <span>{t.chooseTime}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {provider.availableSlots.map((slot) => (
              <span
                key={slot}
                className="px-3.5 py-2 rounded-[12px] bg-[#FAF8F3] border border-[#E6E2D8] text-[14px] font-bold text-[#1F2937]"
              >
                {slot}
              </span>
            ))}
          </div>
          <Button onClick={onBook}>{t.bookSession}</Button>
        </Card>
      )}
    </div>
  );
}
