import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, Sparkles } from 'lucide-react';
import type { LanguageCode } from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { RIGHTS_TOPICS, SEND_NEWS } from '../data/content';
import { simplifyTextAi, translateContentAi } from '../services/aiClient';
import { BackHeader, BottomSheet, Button, Card } from '../components/ui';

interface NewsRightsScreenProps {
  lang: LanguageCode;
  onBack: () => void;
}

interface ActiveArticle {
  title: string;
  icon: string;
  points: string[];
  footer?: string;
}

export function NewsRightsScreen({ lang, onBack }: NewsRightsScreenProps) {
  const t = getTranslation(lang);
  const langOption = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  const [section, setSection] = useState<'rights' | 'news'>('rights');
  const [cardIndex, setCardIndex] = useState(0);
  const [activeArticle, setActiveArticle] = useState<ActiveArticle | null>(null);
  const [aiBullets, setAiBullets] = useState<string[] | null>(null);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState<'simplify' | 'translate' | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const openArticle = (article: ActiveArticle) => {
    setActiveArticle(article);
    setAiBullets(null);
    setTranslatedText(null);
    setAiError(null);
  };

  const handleSimplify = async () => {
    if (!activeArticle) return;
    setLoadingAi('simplify');
    setAiError(null);
    try {
      const { simplifiedBullets } = await simplifyTextAi({
        text: `${activeArticle.title}\n${activeArticle.points.join('\n')}`,
        languageName: langOption.englishName,
      });
      setAiBullets(simplifiedBullets);
    } catch {
      setAiError(t.errorGeneric);
    } finally {
      setLoadingAi(null);
    }
  };

  const handleTranslate = async () => {
    if (!activeArticle) return;
    setLoadingAi('translate');
    setAiError(null);
    const targetName = lang === 'en' ? 'Turkish' : langOption.englishName;
    try {
      const { translatedText: out } = await translateContentAi({
        text: `${activeArticle.title}\n${activeArticle.points.join('\n')}`,
        targetLanguage: targetName,
      });
      setTranslatedText(out);
    } catch {
      setAiError(t.errorGeneric);
    } finally {
      setLoadingAi(null);
    }
  };

  const items = section === 'rights' ? RIGHTS_TOPICS : SEND_NEWS;
  const safeIndex = Math.min(cardIndex, items.length - 1);
  const featured = items[safeIndex];

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.newsRightsTitle} onBack={onBack} backLabel={t.back} />

      {/* Section Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFECE3] rounded-[16px]" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={section === 'rights'}
          onClick={() => {
            setSection('rights');
            setCardIndex(0);
          }}
          className={`min-h-[44px] rounded-[13px] text-[15px] font-bold cursor-pointer ${
            section === 'rights' ? 'bg-white text-[#1F2937] shadow-sm' : 'text-[#6B7280]'
          }`}
        >
          {t.rightsSection}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'news'}
          onClick={() => {
            setSection('news');
            setCardIndex(0);
          }}
          className={`min-h-[44px] rounded-[13px] text-[15px] font-bold cursor-pointer ${
            section === 'news' ? 'bg-white text-[#1F2937] shadow-sm' : 'text-[#6B7280]'
          }`}
        >
          {t.latestNewsSection}
        </button>
      </div>

      {/* Featured Swipeable / Navigable Card */}
      <Card className="p-6 flex flex-col gap-4 border border-[#2A9D8F]/20">
        <div className="flex items-center justify-between">
          <span className="w-14 h-14 rounded-2xl bg-[#FAF8F3] flex items-center justify-center text-3xl">
            {featured.icon}
          </span>
          <span className="text-[13px] font-bold text-[#6B7280] tabular-nums">
            {safeIndex + 1} / {items.length}
          </span>
        </div>

        <div>
          <h2 className="text-[22px] font-extrabold text-[#1F2937] leading-snug">
            {featured.title}
          </h2>
          <p className="text-[16px] text-[#6B7280] mt-1">{featured.shortLine}</p>
        </div>

        <Button
          onClick={() =>
            openArticle({
              title: featured.title,
              icon: featured.icon,
              points: featured.easyReadPoints,
              footer: 'statutoryNote' in featured ? featured.statutoryNote : featured.date,
            })
          }
        >
          Read Easy Read guide
        </Button>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous card"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#FAF8F3] flex items-center justify-center text-[#1F2937] disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-1.5">
            {items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                aria-label={it.title}
                onClick={() => setCardIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-6 bg-[#2A9D8F]' : 'w-2 bg-[#D5CFC2]'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={safeIndex === items.length - 1}
            onClick={() => setCardIndex((i) => Math.min(items.length - 1, i + 1))}
            aria-label="Next card"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#FAF8F3] flex items-center justify-center text-[#1F2937] disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </Card>

      {/* Quick Tap List (next 3 items) */}
      <div className="flex flex-col gap-2.5">
        {items.slice(0, 4).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              openArticle({
                title: item.title,
                icon: item.icon,
                points: item.easyReadPoints,
                footer: 'statutoryNote' in item ? item.statutoryNote : item.date,
              })
            }
            className="w-full bg-white rounded-[18px] p-4 shadow-[0_3px_14px_rgba(31,41,55,0.05)] flex items-center gap-3.5 text-left hover:border-[#2A9D8F] border border-transparent cursor-pointer"
          >
            <span className="text-2xl shrink-0" aria-hidden="true">
              {item.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[16px] font-extrabold text-[#1F2937] truncate">{item.title}</div>
              <div className="text-[14px] text-[#6B7280] truncate">{item.shortLine}</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#6B7280] shrink-0" />
          </button>
        ))}
      </div>

      {/* Article Detail BottomSheet */}
      <BottomSheet
        open={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title ?? ''}
      >
        {activeArticle && (
          <div className="flex flex-col gap-4">
            <Card className="p-4">
              <ul className="space-y-2.5 text-[16px] text-[#1F2937] list-disc pl-5 leading-snug">
                {(aiBullets ?? activeArticle.points).map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              {activeArticle.footer && (
                <div className="mt-3 pt-2.5 border-t border-[#F1EDE3] text-[13px] font-bold text-[#6B7280]">
                  {activeArticle.footer}
                </div>
              )}
            </Card>

            {translatedText && (
              <Card className="p-4 bg-[#F2FAF9] border border-[#2A9D8F]/25">
                <p className="text-[15px] text-[#1F2937] whitespace-pre-line leading-relaxed">
                  {translatedText}
                </p>
              </Card>
            )}

            {aiError && (
              <p className="text-[14px] font-bold text-[#E63946]">{aiError}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                disabled={loadingAi !== null}
                onClick={handleSimplify}
              >
                <Sparkles className="w-4 h-4" />
                <span>{loadingAi === 'simplify' ? t.thinking : t.explainSimply}</span>
              </Button>
              <Button
                disabled={loadingAi !== null}
                onClick={handleTranslate}
              >
                <Globe className="w-4 h-4" />
                <span>{loadingAi === 'translate' ? t.thinking : t.translateThis}</span>
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
