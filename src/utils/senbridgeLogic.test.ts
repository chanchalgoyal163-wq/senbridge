import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProfileCompleteness,
  computeSmartMatchFallback,
  DEFAULT_CHILD_PROFILE,
  DEFAULT_FILTERS,
  DEFAULT_PROVIDER_PROFILE,
  detectCrisisMessage,
  detectVagueEhcpPhrases,
  filterProviders,
} from './senbridgeLogic';
import { PROVIDERS } from '../data/providers';
import { LANGUAGES, TRANSLATIONS } from '../i18n/translations';
import { SAMPLE_EHCP_TEXT } from '../data/content';

test('providers dataset has 5 realistic entries per category (35 total)', () => {
  assert.equal(PROVIDERS.length, 35);
  const categories = ['clubs', 'schools', 'carers', 'tutors', 'childcare', 'events', 'volunteering'];
  for (const cat of categories) {
    const count = PROVIDERS.filter((p) => p.category === cat).length;
    assert.equal(count, 5, `Expected 5 providers in ${cat}, got ${count}`);
  }
});

test('filterProviders filters by category, borough, discount, and search query', () => {
  const towerHamletsClubs = filterProviders(
    PROVIDERS,
    'clubs',
    { ...DEFAULT_FILTERS, borough: 'Tower Hamlets' },
    ''
  );
  assert.equal(towerHamletsClubs.length, 1);
  assert.equal(towerHamletsClubs[0].name, 'Mile End Sensory Swim');

  const discountedTutors = filterProviders(
    PROVIDERS,
    'tutors',
    { ...DEFAULT_FILTERS, freeOrDiscounted: true },
    'speech'
  );
  assert.ok(discountedTutors.length >= 1);
  assert.equal(discountedTutors[0].id, 'tutor-1');
});

test('computeSmartMatchFallback ranks closest matching child need & borough first', () => {
  const carers = PROVIDERS.filter((p) => p.category === 'carers');
  const ranked = computeSmartMatchFallback(carers, DEFAULT_CHILD_PROFILE, 'Polish');
  assert.equal(ranked.length, 5);
  // Kasia Nowak is in Tower Hamlets, supports autism + speech, speaks Polish
  assert.equal(ranked[0].id, 'carer-1');
  assert.match(ranked[0].reason, /Polish/i);
});

test('detectCrisisMessage catches English and multilingual crisis signals', () => {
  assert.equal(detectCrisisMessage('We are in immediate danger right now'), true);
  assert.equal(detectCrisisMessage('I feel I might hurt myself'), true);
  assert.equal(detectCrisisMessage('Acil yardım lazım'), true);
  assert.equal(detectCrisisMessage('How do I request an EHCP assessment?'), false);
});

test('detectVagueEhcpPhrases flags unquantified weasel words in sample EHCP', () => {
  const found = detectVagueEhcpPhrases(SAMPLE_EHCP_TEXT);
  assert.ok(found.includes('access to'));
  assert.ok(found.includes('as appropriate'));
  assert.ok(found.includes('opportunities for'));
  assert.ok(found.includes('regularly'));
});

test('all 12 languages have complete translation dictionaries', () => {
  assert.equal(LANGUAGES.length, 12);
  const enKeys = Object.keys(TRANSLATIONS.en);
  for (const lang of LANGUAGES) {
    const dict = TRANSLATIONS[lang.code];
    assert.ok(dict, `Missing dictionary for ${lang.code}`);
    for (const key of enKeys) {
      assert.ok(key in dict, `Missing key "${key}" in ${lang.code}`);
    }
  }
});

test('calculateProfileCompleteness calculates percentage up to 100%', () => {
  const partial = calculateProfileCompleteness({
    ...DEFAULT_PROVIDER_PROFILE,
    name: 'Samira',
    bio: 'Warm and patient SEN tutor supporting primary pupils.',
  });
  assert.equal(partial, 85);
});
