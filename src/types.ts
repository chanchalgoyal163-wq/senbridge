export type LanguageCode =
  | 'en'
  | 'tr'
  | 'es'
  | 'de'
  | 'fr'
  | 'it'
  | 'pl'
  | 'ru'
  | 'hi'
  | 'zh'
  | 'ja'
  | 'ko';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  flag: string;
  speechLang: string;
}

export type UserRole = 'parent' | 'provider' | 'volunteer';

export type NeedKey =
  | 'autism'
  | 'adhd'
  | 'speech'
  | 'dyslexia'
  | 'physical'
  | 'sensory'
  | 'emotional'
  | 'learning'
  | 'other';

export type LondonBorough =
  | 'Tower Hamlets'
  | 'Hackney'
  | 'Newham'
  | 'Camden'
  | 'Lambeth'
  | 'Ealing'
  | 'Southwark'
  | 'Islington';

export type ProviderCategory =
  | 'clubs'
  | 'schools'
  | 'carers'
  | 'tutors'
  | 'childcare'
  | 'events'
  | 'volunteering';

export interface ChildProfile {
  parentName: string;
  nickname: string;
  age: number;
  needs: NeedKey[];
  borough: LondonBorough;
  role: UserRole;
  onboardingCompleted: boolean;
}

export interface AccessibilitySettings {
  textSize: 'normal' | 'large';
  easyRead: boolean;
}

export interface ProviderReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface ProviderListing {
  id: string;
  category: ProviderCategory;
  name: string;
  initials: string;
  avatarColor: string;
  verified: boolean;
  dbsChecked: boolean;
  rating: number;
  reviewCount: number;
  borough: LondonBorough;
  distanceMiles: number;
  pricePerHour: number; // 0 means Free
  priceLabel: string;
  hasDiscount: boolean;
  discountNote?: string;
  availableToday: boolean;
  shortNoticeCare?: boolean;
  ageRange: [number, number];
  languages: string[];
  needsSupported: NeedKey[];
  shortTagline: string;
  bio: string;
  qualifications: string[];
  availableSlots: string[];
  reviews: ProviderReview[];
}

export interface SmartMatchResult {
  id: string;
  reason: string;
}

export interface FindFilters {
  borough: LondonBorough | 'all';
  age: number | 'all';
  need: NeedKey | 'all';
  maxPrice: number | 'all';
  language: string | 'all';
  freeOrDiscounted: boolean;
  availableToday: boolean;
}

export interface Booking {
  id: string;
  providerId: string;
  providerName: string;
  category: ProviderCategory | 'interpreter';
  date: string;
  timeSlot: string;
  childNote: string;
  priceLabel: string;
  status: 'confirmed' | 'cancelled';
  isMeetingCare?: boolean;
  language?: string;
}

export interface EhcpAnalysis {
  needs: string[];
  support: string[];
  keyDates: string[];
  nextSteps: string[];
  unclearWarning?: string;
}

export interface AiActionLink {
  label: string;
  target: 'find' | 'book' | 'news' | 'translate' | 'sos';
  category?: ProviderCategory;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  bullets?: string[];
  tellMeMore?: string;
  ehcpAnalysis?: EhcpAnalysis;
  actionLinks?: AiActionLink[];
  fileName?: string;
  isDemo?: boolean;
  error?: string;
  retryPrompt?: string;
  simplifiedBullets?: string[];
}

export interface ProviderDocUpload {
  type: 'qualifications' | 'dbs' | 'firstAid' | 'references';
  fileName: string;
  extractedName: string;
  extractedDate: string;
  confirmed: boolean;
}

export interface ProviderRequest {
  id: string;
  parentName: string;
  childAge: number;
  needLabel: string;
  date: string;
  time: string;
  note: string;
  status: 'pending' | 'accepted' | 'declined';
  amount: number;
}

export interface ProviderProfile {
  registered: boolean;
  verified: boolean;
  name: string;
  role: 'Tutor' | 'Carer' | 'Specialist' | 'Club' | 'Interpreter';
  avatarColor: string;
  boroughs: LondonBorough[];
  languages: string[];
  needsSupported: NeedKey[];
  ageGroups: string[];
  bio: string;
  hourlyRate: number;
  discountedRate: number;
  freeFirstSession: boolean;
  availability: string[];
  shortNoticeChildcare: boolean;
  documents: ProviderDocUpload[];
  requests: ProviderRequest[];
  earnings: number;
  rating: number;
}

export interface CommunityPost {
  id: string;
  author: string;
  borough: LondonBorough;
  timeAgo: string;
  text: string;
  likes: number;
  liked?: boolean;
  replies: { id: string; author: string; text: string }[];
}

export type MainTab = 'home' | 'find' | 'ask' | 'me';

export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'find'
  | 'providerDetail'
  | 'book'
  | 'ask'
  | 'translate'
  | 'news'
  | 'community'
  | 'volunteer'
  | 'me'
  | 'myChild'
  | 'myBookings'
  | 'saved'
  | 'accessibility'
  | 'becomeProvider'
  | 'providerDashboard'
  | 'whySenbridge'
  | 'about'
  | 'privacy';
