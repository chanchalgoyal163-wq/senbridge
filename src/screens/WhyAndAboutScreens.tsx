import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  BUSINESS_MODEL_CARDS,
  PROBLEM_SOLUTION_CARDS,
  WHY_STATS_MORE,
  WHY_STATS_PRIMARY,
} from '../data/content';
import { BackHeader, Button, Card } from '../components/ui';

export function WhySenbridgeScreen({
  lang,
  onBack,
}: {
  lang: LanguageCode;
  onBack: () => void;
}) {
  const t = getTranslation(lang);
  const [showMoreStats, setShowMoreStats] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const stats = showMoreStats
    ? [...WHY_STATS_PRIMARY, ...WHY_STATS_MORE]
    : WHY_STATS_PRIMARY;

  const currentPair = PROBLEM_SOLUTION_CARDS[slideIdx];

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.whyTitle} onBack={onBack} backLabel={t.back} />

      <div className="flex flex-col gap-3">
        {stats.map((s) => (
          <Card key={s.number} className="p-5 flex flex-col gap-1">
            <div className="text-[32px] font-extrabold text-[#1E776C] leading-none tabular-nums">
              {s.number}
            </div>
            <div className="text-[16px] font-bold text-[#1F2937] mt-1">{s.line}</div>
            <div className="text-[12px] font-semibold text-[#6B7280]">{s.source}</div>
          </Card>
        ))}
      </div>

      <Button
        variant="secondary"
        onClick={() => setShowMoreStats((prev) => !prev)}
      >
        {showMoreStats ? t.seeLess : t.seeMore}
      </Button>

      {/* Swipeable Problem -> Solution Deck */}
      <div className="pt-2 flex flex-col gap-2.5">
        <h2 className="text-[19px] font-extrabold text-[#1F2937]">
          {t.problemSolutionTitle}
        </h2>
        <Card className="p-5 flex flex-col gap-4 border border-[#2A9D8F]/20">
          <div className="flex items-center justify-between">
            <span className="text-3xl" aria-hidden="true">
              {currentPair.icon}
            </span>
            <span className="text-[13px] font-bold text-[#6B7280] tabular-nums">
              {slideIdx + 1} / {PROBLEM_SOLUTION_CARDS.length}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[15px] font-bold text-[#6B7280] line-through decoration-[#E63946]/60">
              {currentPair.problem}
            </div>
            <div className="flex items-center gap-2 text-[19px] font-extrabold text-[#1E776C]">
              <ArrowRight className="w-5 h-5 shrink-0" />
              <span>{currentPair.solution}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() =>
                setSlideIdx((i) =>
                  i === 0 ? PROBLEM_SOLUTION_CARDS.length - 1 : i - 1
                )
              }
              aria-label="Previous solution"
              className="min-h-[44px] min-w-[44px] rounded-full bg-[#FAF8F3] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-1.5">
              {PROBLEM_SOLUTION_CARDS.map((p, idx) => (
                <button
                  key={p.problem}
                  type="button"
                  aria-label={p.solution}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-[#2A9D8F]' : 'w-2 bg-[#D5CFC2]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setSlideIdx((i) => (i + 1) % PROBLEM_SOLUTION_CARDS.length)
              }
              aria-label="Next solution"
              className="min-h-[44px] min-w-[44px] rounded-full bg-[#FAF8F3] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AboutBusinessScreen({
  lang,
  onBack,
}: {
  lang: LanguageCode;
  onBack: () => void;
}) {
  const t = getTranslation(lang);

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.aboutTitle} onBack={onBack} backLabel={t.back} />

      <div className="flex flex-col gap-3">
        {BUSINESS_MODEL_CARDS.map((item) => (
          <Card key={item.title} className="p-4 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FAF8F3] flex items-center justify-center text-2xl shrink-0">
              {item.icon}
            </div>
            <div>
              <h2 className="text-[17px] font-extrabold text-[#1F2937]">{item.title}</h2>
              <p className="text-[15px] text-[#6B7280] mt-0.5 leading-snug">{item.line}</p>
            </div>
          </Card>
        ))}
      </div>

      <p className="text-[13px] text-center text-[#6B7280] px-2 pt-2 leading-relaxed">
        {t.aboutFooter}
      </p>
    </div>
  );
}
