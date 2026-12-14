import React, { useEffect, useMemo, useState } from 'react';
import { Globe, Home, Search, Sparkles, User } from 'lucide-react';
import type {
  AccessibilitySettings,
  AiActionLink,
  AppScreen,
  Booking,
  ChildProfile,
  CommunityPost,
  LanguageCode,
  MainTab,
  ProviderCategory,
  ProviderListing,
  ProviderProfile,
  UserRole,
} from './types';
import { getTranslation, LANGUAGES } from './i18n/translations';
import { INITIAL_COMMUNITY_POSTS } from './data/content';
import {
  DEFAULT_CHILD_PROFILE,
  DEFAULT_PROVIDER_PROFILE,
} from './utils/senbridgeLogic';
import { SenbridgeLogo } from './components/ui';
import { LanguageSheet } from './components/LanguageSheet';
import { SosSheet } from './components/SosSheet';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { FindScreen, ProviderDetailScreen } from './screens/FindScreen';
import { BookingScreen } from './screens/BookingScreen';
import { AskAiScreen } from './screens/AskAiScreen';
import { TranslateScreen } from './screens/TranslateScreen';
import { NewsRightsScreen } from './screens/NewsRightsScreen';
import {
  CommunityScreen,
  VolunteerScreen,
} from './screens/CommunityAndVolunteerScreens';
import {
  AccessibilityScreen,
  MeScreen,
  MyBookingsScreen,
  MyChildScreen,
  PrivacyScreen,
  SavedScreen,
} from './screens/MeScreen';
import {
  BecomeProviderScreen,
  ProviderDashboardScreen,
} from './screens/BecomeProviderScreen';
import {
  AboutBusinessScreen,
  WhySenbridgeScreen,
} from './screens/WhyAndAboutScreens';

const STORAGE_KEY = 'senbridge_state_v1';

interface PersistedState {
  lang: LanguageCode;
  profile: ChildProfile;
  accessibility: AccessibilitySettings;
  bookings: Booking[];
  savedIds: string[];
  providerProfile: ProviderProfile;
  communityPosts: CommunityPost[];
  rsvpIds: string[];
  joinedGroupIds: string[];
  volunteerHours: number;
  volunteerAppliedIds: string[];
}

function loadInitialState(): PersistedState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const defaults: PersistedState = {
    lang: 'en',
    profile: {
      ...DEFAULT_CHILD_PROFILE,
      onboardingCompleted: autostart,
    },
    accessibility: { textSize: 'normal', easyRead: false },
    bookings: [],
    savedIds: ['club-1', 'tutor-1'],
    providerProfile: DEFAULT_PROVIDER_PROFILE,
    communityPosts: INITIAL_COMMUNITY_POSTS,
    rsvpIds: [],
    joinedGroupIds: [],
    volunteerHours: 6,
    volunteerAppliedIds: [],
  };

  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
        onboardingCompleted: autostart ? true : Boolean(parsed.profile?.onboardingCompleted),
      },
      accessibility: {
        ...defaults.accessibility,
        ...(parsed.accessibility ?? {}),
      },
      providerProfile: {
        ...defaults.providerProfile,
        ...(parsed.providerProfile ?? {}),
      },
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [screen, setScreen] = useState<AppScreen>(
    state.profile.onboardingCompleted ? 'home' : 'onboarding'
  );
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('home');

  const [languageOpen, setLanguageOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  // Navigation context
  const [findCategory, setFindCategory] = useState<ProviderCategory | null>(null);
  const [findSearch, setFindSearch] = useState('');
  const [activeProvider, setActiveProvider] = useState<ProviderListing | null>(null);
  const [bookingMeetingMode, setBookingMeetingMode] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const t = getTranslation(state.lang);
  const currentLangObj = LANGUAGES.find((l) => l.code === state.lang) ?? LANGUAGES[0];

  const navigate = (next: AppScreen) => {
    setPreviousScreen(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTab: MainTab = useMemo(() => {
    if (screen === 'find' || screen === 'providerDetail' || screen === 'book') return 'find';
    if (screen === 'ask') return 'ask';
    if (
      screen === 'me' ||
      screen === 'myChild' ||
      screen === 'myBookings' ||
      screen === 'saved' ||
      screen === 'accessibility' ||
      screen === 'becomeProvider' ||
      screen === 'providerDashboard' ||
      screen === 'whySenbridge' ||
      screen === 'about' ||
      screen === 'privacy'
    ) {
      return 'me';
    }
    return 'home';
  }, [screen]);

  const nextConfirmedBooking = useMemo(
    () => state.bookings.find((b) => b.status === 'confirmed') ?? null,
    [state.bookings]
  );

  const handleOnboardingComplete = (updated: ChildProfile, role: UserRole) => {
    setState((prev) => ({ ...prev, profile: updated }));
    if (role === 'provider') {
      setScreen('becomeProvider');
    } else if (role === 'volunteer') {
      setScreen('volunteer');
    } else {
      setScreen('home');
    }
  };

  const handleToggleSave = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedIds: prev.savedIds.includes(id)
        ? prev.savedIds.filter((x) => x !== id)
        : [...prev.savedIds, id],
    }));
  };

  const handleConfirmBooking = (booking: Booking) => {
    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
    }));
  };

  const handleActionLink = (link: AiActionLink) => {
    if (link.target === 'sos') {
      setSosOpen(true);
      return;
    }
    if (link.target === 'find') {
      setFindCategory(link.category ?? null);
      setFindSearch('');
      navigate('find');
      return;
    }
    if (link.target === 'book') {
      setActiveProvider(null);
      setBookingMeetingMode(true);
      navigate('book');
      return;
    }
    if (link.target === 'news') {
      navigate('news');
      return;
    }
    if (link.target === 'translate') {
      navigate('translate');
    }
  };

  const handleDownloadData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'senbridge-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    const reset = {
      lang: 'en' as LanguageCode,
      profile: { ...DEFAULT_CHILD_PROFILE, onboardingCompleted: false },
      accessibility: { textSize: 'normal' as const, easyRead: false },
      bookings: [],
      savedIds: [],
      providerProfile: DEFAULT_PROVIDER_PROFILE,
      communityPosts: INITIAL_COMMUNITY_POSTS,
      rsvpIds: [],
      joinedGroupIds: [],
      volunteerHours: 0,
      volunteerAppliedIds: [],
    };
    setState(reset);
    setScreen('onboarding');
  };

  const frameClasses = [
    state.accessibility.textSize === 'large' ? 'senbridge-large-text' : '',
    state.accessibility.easyRead ? 'senbridge-easy-read' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="min-h-screen w-full bg-[#EDE9DF] flex justify-center items-center md:py-5">
      <div
        className={`relative w-full max-w-[430px] min-h-screen md:min-h-[700px] md:h-[820px] md:max-h-[calc(100vh-40px)] bg-[#FAF8F3] md:rounded-[38px] md:shadow-[0_24px_70px_rgba(31,41,55,0.16)] md:border-[8px] md:border-[#1F2937]/90 flex flex-col overflow-hidden ${frameClasses}`}
      >
        {/* TOP BAR: Logo on left, Language button on right. Nothing else. */}
        <header className="h-[60px] px-5 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#ECE8DD] flex items-center justify-between shrink-0 z-30">
          <button
            type="button"
            onClick={() => {
              if (screen !== 'onboarding') navigate('home');
            }}
            aria-label="SENbridge Home"
            className="min-h-[44px] flex items-center cursor-pointer"
          >
            <SenbridgeLogo compact />
          </button>

          <button
            type="button"
            onClick={() => setLanguageOpen(true)}
            aria-label={`${t.chooseLanguage}: ${currentLangObj.nativeName}`}
            className="min-h-[44px] min-w-[44px] px-3 rounded-full bg-white border border-[#E6E2D8] flex items-center gap-1.5 text-[15px] font-bold text-[#1F2937] hover:border-[#2A9D8F] cursor-pointer shadow-xs"
          >
            <span aria-hidden="true">{currentLangObj.flag}</span>
            <Globe className="w-4 h-4 text-[#1E776C]" aria-hidden="true" />
          </button>
        </header>

        {/* MAIN SCROLLABLE VIEWPORT */}
        <main className="flex-1 overflow-y-auto sb-scroll pb-24">
          {screen === 'onboarding' && (
            <OnboardingScreen
              lang={state.lang}
              profile={state.profile}
              onComplete={handleOnboardingComplete}
              onOpenLanguage={() => setLanguageOpen(true)}
            />
          )}

          {screen === 'home' && (
            <HomeScreen
              lang={state.lang}
              profile={state.profile}
              nextBooking={nextConfirmedBooking}
              onSearchSubmit={(q) => {
                setFindCategory(null);
                setFindSearch(q);
                navigate('find');
              }}
              onNavigate={(target) => {
                if (target === 'find') {
                  setFindCategory(null);
                  setFindSearch('');
                }
                navigate(target);
              }}
              onOpenMeetingCare={() => {
                setActiveProvider(null);
                setBookingMeetingMode(true);
                navigate('book');
              }}
            />
          )}

          {screen === 'find' && (
            <FindScreen
              lang={state.lang}
              profile={state.profile}
              initialCategory={findCategory}
              initialSearch={findSearch}
              savedIds={state.savedIds}
              onToggleSave={handleToggleSave}
              onSelectProvider={(p) => {
                setActiveProvider(p);
                navigate('providerDetail');
              }}
              onClearInitial={() => {
                setFindCategory(null);
                setFindSearch('');
              }}
              onBackHome={() => navigate('home')}
            />
          )}

          {screen === 'providerDetail' && activeProvider && (
            <ProviderDetailScreen
              lang={state.lang}
              provider={activeProvider}
              isSaved={state.savedIds.includes(activeProvider.id)}
              onToggleSave={() => handleToggleSave(activeProvider.id)}
              onBook={() => {
                setBookingMeetingMode(activeProvider.category === 'childcare');
                navigate('book');
              }}
              onBack={() =>
                navigate(previousScreen === 'saved' ? 'saved' : 'find')
              }
            />
          )}

          {screen === 'book' && (
            <BookingScreen
              lang={state.lang}
              profile={state.profile}
              initialProvider={activeProvider}
              meetingMode={bookingMeetingMode}
              onConfirmBooking={handleConfirmBooking}
              onDone={() => {
                setActiveProvider(null);
                setBookingMeetingMode(false);
                navigate('home');
              }}
              onBack={() =>
                navigate(activeProvider ? 'providerDetail' : 'home')
              }
            />
          )}

          {screen === 'ask' && (
            <AskAiScreen
              lang={state.lang}
              profile={state.profile}
              easyRead={state.accessibility.easyRead}
              onTriggerSos={() => setSosOpen(true)}
              onActionLink={handleActionLink}
              onBackHome={() => navigate('home')}
            />
          )}

          {screen === 'translate' && (
            <TranslateScreen
              lang={state.lang}
              onBookInterpreter={handleConfirmBooking}
              onBack={() => navigate('home')}
            />
          )}

          {screen === 'news' && (
            <NewsRightsScreen
              lang={state.lang}
              onBack={() => navigate('home')}
            />
          )}

          {screen === 'community' && (
            <CommunityScreen
              lang={state.lang}
              profile={state.profile}
              posts={state.communityPosts}
              rsvpIds={state.rsvpIds}
              joinedGroupIds={state.joinedGroupIds}
              onToggleRsvp={(id) =>
                setState((prev) => ({
                  ...prev,
                  rsvpIds: prev.rsvpIds.includes(id)
                    ? prev.rsvpIds.filter((x) => x !== id)
                    : [...prev.rsvpIds, id],
                }))
              }
              onToggleGroup={(id) =>
                setState((prev) => ({
                  ...prev,
                  joinedGroupIds: prev.joinedGroupIds.includes(id)
                    ? prev.joinedGroupIds.filter((x) => x !== id)
                    : [...prev.joinedGroupIds, id],
                }))
              }
              onAddPost={(text) =>
                setState((prev) => ({
                  ...prev,
                  communityPosts: [
                    {
                      id: `post-${Date.now()}`,
                      author: prev.profile.parentName || 'Sarah',
                      borough: prev.profile.borough,
                      timeAgo: 'Just now',
                      text,
                      likes: 1,
                      liked: true,
                      replies: [],
                    },
                    ...prev.communityPosts,
                  ],
                }))
              }
              onToggleLike={(postId) =>
                setState((prev) => ({
                  ...prev,
                  communityPosts: prev.communityPosts.map((p) =>
                    p.id === postId
                      ? {
                          ...p,
                          liked: !p.liked,
                          likes: p.liked ? p.likes - 1 : p.likes + 1,
                        }
                      : p
                  ),
                }))
              }
              onBack={() => navigate('home')}
            />
          )}

          {screen === 'volunteer' && (
            <VolunteerScreen
              lang={state.lang}
              hours={state.volunteerHours}
              appliedIds={state.volunteerAppliedIds}
              onApplyRole={(id) =>
                setState((prev) => ({
                  ...prev,
                  volunteerAppliedIds: prev.volunteerAppliedIds.includes(id)
                    ? prev.volunteerAppliedIds
                    : [...prev.volunteerAppliedIds, id],
                }))
              }
              onLogHour={() =>
                setState((prev) => ({ ...prev, volunteerHours: prev.volunteerHours + 2 }))
              }
              onBack={() => navigate('home')}
            />
          )}

          {screen === 'me' && (
            <MeScreen
              lang={state.lang}
              providerProfile={state.providerProfile}
              bookingsCount={state.bookings.filter((b) => b.status === 'confirmed').length}
              savedCount={state.savedIds.length}
              onNavigate={navigate}
              onOpenLanguage={() => setLanguageOpen(true)}
              onBackHome={() => navigate('home')}
            />
          )}

          {screen === 'myChild' && (
            <MyChildScreen
              lang={state.lang}
              profile={state.profile}
              onSave={(profile) => setState((prev) => ({ ...prev, profile }))}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'myBookings' && (
            <MyBookingsScreen
              lang={state.lang}
              bookings={state.bookings}
              onCancelBooking={(id) =>
                setState((prev) => ({
                  ...prev,
                  bookings: prev.bookings.map((b) =>
                    b.id === id ? { ...b, status: 'cancelled' } : b
                  ),
                }))
              }
              onRescheduleBooking={(id, newDate, newTime) =>
                setState((prev) => ({
                  ...prev,
                  bookings: prev.bookings.map((b) =>
                    b.id === id ? { ...b, date: newDate, timeSlot: newTime } : b
                  ),
                }))
              }
              onFindHelp={() => {
                setActiveProvider(null);
                setBookingMeetingMode(true);
                navigate('book');
              }}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'saved' && (
            <SavedScreen
              lang={state.lang}
              savedIds={state.savedIds}
              onSelectProvider={(p) => {
                setActiveProvider(p);
                navigate('providerDetail');
              }}
              onBrowse={() => navigate('find')}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'accessibility' && (
            <AccessibilityScreen
              lang={state.lang}
              settings={state.accessibility}
              onChange={(accessibility) => setState((prev) => ({ ...prev, accessibility }))}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'becomeProvider' && (
            <BecomeProviderScreen
              lang={state.lang}
              profile={state.providerProfile}
              onSaveProfile={(providerProfile) =>
                setState((prev) => ({ ...prev, providerProfile }))
              }
              onOpenDashboard={() => navigate('providerDashboard')}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'providerDashboard' && (
            <ProviderDashboardScreen
              lang={state.lang}
              profile={state.providerProfile}
              onRespondRequest={(reqId, status) =>
                setState((prev) => {
                  const target = prev.providerProfile.requests.find((r) => r.id === reqId);
                  return {
                    ...prev,
                    providerProfile: {
                      ...prev.providerProfile,
                      earnings:
                        status === 'accepted' && target
                          ? prev.providerProfile.earnings + target.amount
                          : prev.providerProfile.earnings,
                      requests: prev.providerProfile.requests.map((r) =>
                        r.id === reqId ? { ...r, status } : r
                      ),
                    },
                  };
                })
              }
              onEditProfile={() => navigate('becomeProvider')}
              onBack={() => navigate('me')}
            />
          )}

          {screen === 'whySenbridge' && (
            <WhySenbridgeScreen lang={state.lang} onBack={() => navigate('me')} />
          )}

          {screen === 'about' && (
            <AboutBusinessScreen lang={state.lang} onBack={() => navigate('me')} />
          )}

          {screen === 'privacy' && (
            <PrivacyScreen
              lang={state.lang}
              onDownloadData={handleDownloadData}
              onDeleteAllData={handleDeleteAllData}
              onBack={() => navigate('me')}
            />
          )}
        </main>

        {/* FLOATING RED SOS BUTTON ON EVERY SCREEN */}
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          aria-label="SOS Urgent help"
          className={`absolute right-4 z-40 w-[50px] h-[50px] rounded-full bg-[#E63946] text-white font-extrabold text-[13px] tracking-wide shadow-[0_6px_18px_rgba(230,57,70,0.4)] hover:bg-[#D12F3C] active:scale-95 transition-transform flex items-center justify-center cursor-pointer ${
            screen === 'onboarding' ? 'bottom-5' : 'bottom-[76px]'
          }`}
        >
          SOS
        </button>

        {/* BOTTOM NAVIGATION (4 TABS ONLY) */}
        {screen !== 'onboarding' && (
          <nav
            aria-label="Main navigation"
            className="h-[64px] bg-white/95 backdrop-blur-md border-t border-[#ECE8DD] grid grid-cols-4 items-center shrink-0 z-30"
          >
            {(
              [
                { id: 'home', label: t.tabHome, icon: Home, target: 'home' as AppScreen },
                { id: 'find', label: t.tabFind, icon: Search, target: 'find' as AppScreen },
                { id: 'ask', label: t.tabAskAi, icon: Sparkles, target: 'ask' as AppScreen },
                { id: 'me', label: t.tabMe, icon: User, target: 'me' as AppScreen },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.target === 'find') {
                      setFindCategory(null);
                      setFindSearch('');
                    }
                    navigate(tab.target);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                    isActive ? 'text-[#1E776C]' : 'text-[#6B7280]'
                  }`}
                >
                  <Icon
                    className={`w-[22px] h-[22px] ${
                      isActive ? 'stroke-[2.5]' : 'stroke-[2]'
                    }`}
                  />
                  <span className="text-[11px] font-extrabold leading-none truncate max-w-[80px]">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* LANGUAGE BOTTOM SHEET */}
        <LanguageSheet
          open={languageOpen}
          onClose={() => setLanguageOpen(false)}
          currentLang={state.lang}
          onSelect={(lang) => setState((prev) => ({ ...prev, lang }))}
        />

        {/* SOS BOTTOM SHEET */}
        <SosSheet
          open={sosOpen}
          onClose={() => setSosOpen(false)}
          lang={state.lang}
          borough={state.profile.borough}
          onOpenUrgentChildcare={() => {
            setActiveProvider(null);
            setBookingMeetingMode(true);
            navigate('book');
          }}
        />
      </div>
    </div>
  );
}
