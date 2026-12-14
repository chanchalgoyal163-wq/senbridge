import type {
  ChildProfile,
  FindFilters,
  ProviderCategory,
  ProviderListing,
  ProviderProfile,
  SmartMatchResult,
} from '../types';

export const DEFAULT_FILTERS: FindFilters = {
  borough: 'all',
  age: 'all',
  need: 'all',
  maxPrice: 'all',
  language: 'all',
  freeOrDiscounted: false,
  availableToday: false,
};

export const DEFAULT_CHILD_PROFILE: ChildProfile = {
  parentName: 'Sarah',
  nickname: 'Leo',
  age: 7,
  needs: ['autism', 'speech'],
  borough: 'Tower Hamlets',
  role: 'parent',
  onboardingCompleted: false,
};

export const DEFAULT_PROVIDER_PROFILE: ProviderProfile = {
  registered: false,
  verified: false,
  name: '',
  role: 'Tutor',
  avatarColor: '#2A9D8F',
  boroughs: ['Tower Hamlets'],
  languages: ['English'],
  needsSupported: ['autism'],
  ageGroups: ['5–11'],
  bio: '',
  hourlyRate: 24,
  discountedRate: 16,
  freeFirstSession: true,
  availability: ['Tue afternoon', 'Thu afternoon', 'Sat morning'],
  shortNoticeChildcare: false,
  documents: [],
  requests: [
    {
      id: 'req-1',
      parentName: 'Amina K.',
      childAge: 6,
      needLabel: 'Autism & Speech',
      date: 'Thu 12 Mar',
      time: '16:00',
      note: 'Likes visual timers and quiet voices.',
      status: 'pending',
      amount: 24,
    },
    {
      id: 'req-2',
      parentName: 'Tomasz W.',
      childAge: 9,
      needLabel: 'ADHD',
      date: 'Sat 14 Mar',
      time: '10:30',
      note: 'Needs short movement breaks every 15 mins.',
      status: 'pending',
      amount: 24,
    },
  ],
  earnings: 312,
  rating: 4.9,
};

export function filterProviders(
  providers: ProviderListing[],
  category: ProviderCategory | 'all',
  filters: FindFilters,
  searchQuery: string
): ProviderListing[] {
  const q = searchQuery.trim().toLowerCase();
  return providers.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (filters.borough !== 'all' && p.borough !== filters.borough) return false;
    if (filters.need !== 'all' && !p.needsSupported.includes(filters.need)) return false;
    if (filters.age !== 'all' && (filters.age < p.ageRange[0] || filters.age > p.ageRange[1])) {
      return false;
    }
    if (filters.maxPrice !== 'all' && p.pricePerHour > filters.maxPrice) return false;
    if (
      filters.language !== 'all' &&
      !p.languages.some((l) => l.toLowerCase() === filters.language.toLowerCase())
    ) {
      return false;
    }
    if (filters.freeOrDiscounted && !p.hasDiscount && p.pricePerHour > 0) return false;
    if (filters.availableToday && !p.availableToday) return false;

    if (q) {
      const haystack = [
        p.name,
        p.borough,
        p.shortTagline,
        p.bio,
        ...p.languages,
        ...p.needsSupported,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function computeSmartMatchFallback(
  providers: ProviderListing[],
  childProfile: ChildProfile,
  preferredLanguageName: string
): SmartMatchResult[] {
  const scored = providers.map((p) => {
    let score = 0;
    const matchedNeeds = childProfile.needs.filter((n) => p.needsSupported.includes(n));
    score += matchedNeeds.length * 30;
    if (p.borough === childProfile.borough) score += 25;
    if (childProfile.age >= p.ageRange[0] && childProfile.age <= p.ageRange[1]) score += 15;
    const speaksPrefLang = p.languages.some(
      (l) => l.toLowerCase() === preferredLanguageName.toLowerCase()
    );
    if (speaksPrefLang && preferredLanguageName !== 'English') score += 20;
    if (p.hasDiscount || p.pricePerHour === 0) score += 8;
    score += Math.max(0, 10 - p.distanceMiles * 2);
    score += p.rating * 2;

    const parts: string[] = [];
    if (matchedNeeds.length > 0) {
      parts.push(`Great for ${matchedNeeds[0]}`);
    } else {
      parts.push(`Age ${p.ageRange[0]}–${p.ageRange[1]}`);
    }
    if (speaksPrefLang && preferredLanguageName !== 'English') {
      parts.push(`speaks ${preferredLanguageName}`);
    } else if (p.hasDiscount || p.pricePerHour === 0) {
      parts.push(p.pricePerHour === 0 ? 'free support' : 'discount available');
    }
    parts.push(`${p.distanceMiles.toFixed(1)} mi`);

    return {
      id: p.id,
      score,
      reason: parts.join(', '),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map(({ id, reason }) => ({ id, reason }));
}

const CRISIS_PATTERNS = [
  /\b(suicide|kill myself|end my life|self[- ]?harm|hurt myself)\b/i,
  /\b(immediate danger|in danger|emergency|call 999|ambulance|abuse|unsafe right now)\b/i,
  /\b(can'?t go on|hurting my child|crisis|breakdown right now)\b/i,
  /(intihar|acil yardım|tehlikedeyim|notfall|urgencia|urgence|помощь срочно|紧急)/i,
];

export function detectCrisisMessage(text: string): boolean {
  if (!text.trim()) return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

const VAGUE_EHCP_PHRASES = [
  'access to',
  'as appropriate',
  'as needed',
  'opportunities for',
  'regularly',
  'when staff are available',
  'benefit from',
];

export function detectVagueEhcpPhrases(text: string): string[] {
  const lower = text.toLowerCase();
  return VAGUE_EHCP_PHRASES.filter((phrase) => lower.includes(phrase));
}

export function calculateProfileCompleteness(profile: ProviderProfile): number {
  let score = 0;
  if (profile.name.trim()) score += 20;
  if (profile.boroughs.length > 0) score += 15;
  if (profile.needsSupported.length > 0) score += 15;
  if (profile.bio.trim().length >= 15) score += 15;
  if (profile.hourlyRate > 0) score += 10;
  if (profile.availability.length > 0) score += 10;
  const confirmedDocs = profile.documents.filter((d) => d.confirmed).length;
  score += Math.min(15, confirmedDocs * 5);
  return Math.min(100, score);
}
