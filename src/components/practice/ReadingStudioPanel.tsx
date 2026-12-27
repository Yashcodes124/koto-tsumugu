import React from 'react';
import { Eye, EyeOff, Volume2 } from 'lucide-react';
import type { JlptTrack } from '../../types/adventure';
import type { ReadingPassage } from '../../types/curriculum';
import { playFeedbackTone, speakJapanese, stopJapaneseSpeech } from '../../utils/audio';
import { orderOptionsDeterministically } from '../../utils/optionOrder';
import { resolveReadingParagraphs } from '../../utils/studyLogic';
import { SupplementaryResourcesBar } from '../library/SupplementaryResourcesBar';

interface ReadingStudioPanelProps {
  trackFilter: 'All' | JlptTrack;
  filteredReadingPassages: ReadingPassage[];
  activePassage: ReadingPassage;
  readingAnswers: Record<string, string>;
  readingMode: 'study' | 'challenge';
  showReadingFurigana: boolean;
  showReadingRomaji: boolean;
  showChallengeGlossary: boolean;
  onSelectReadingMode: (mode: 'study' | 'challenge') => void;
  onSelectPassage: (passageId: string) => void;
  onToggleFurigana: () => void;
  onToggleRomaji: () => void;
  onToggleChallengeGlossary: () => void;
  onAnswerQuestion: (
    questionId: string,
    optionId: string,
    isCorrect: boolean,
    xpDelta: number
  ) => void;
}

export const ReadingStudioPanel: React.FC<ReadingStudioPanelProps> = ({
  trackFilter,
  filteredReadingPassages,
  activePassage,
  readingAnswers,
  readingMode,
  showReadingFurigana,
  showReadingRomaji,
  showChallengeGlossary,
  onSelectReadingMode,
  onSelectPassage,
  onToggleFurigana,
  onToggleRomaji,
  onToggleChallengeGlossary,
  onAnswerQuestion,
}) => {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs font-semibold text-[#64748B]">
          {filteredReadingPassages.length} graded passages ({trackFilter})
        </span>
        <div className="inline-flex rounded-xl border border-[#DCE4F0] bg-white p-1">
          <button
            type="button"
            onClick={() => onSelectReadingMode('study')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              readingMode === 'study'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:text-[#172033]'
            }`}
          >
            Study Mode (Helpers Open)
          </button>
          <button
            type="button"
            onClick={() => onSelectReadingMode('challenge')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              readingMode === 'challenge'
                ? 'bg-[#172033] text-white'
                : 'text-[#475569] hover:text-[#172033]'
            }`}
          >
            Challenge Mode (Native Text)
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filteredReadingPassages.map((p) => {
          const active = p.id === activePassage.id;
          const answeredCount = p.questions.filter(
            (q) => readingAnswers[q.id] !== undefined
          ).length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                stopJapaneseSpeech();
                onSelectPassage(p.id);
              }}
              className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                active
                  ? 'border-[#2563EB] bg-[#EFF6FF]'
                  : 'border-[#DCE4F0] bg-white hover:border-[#94A3B8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#2563EB]">
                  {p.track} · {p.genre}
                </p>
                {answeredCount > 0 && (
                  <span className="font-mono text-[10px] font-bold text-[#16A34A]">
                    {answeredCount}/{p.questions.length}
                  </span>
                )}
              </div>
              <p className="mt-1 font-display text-sm font-extrabold text-[#172033]">
                {p.title}
              </p>
              <p className="mt-0.5 font-sans text-xs text-[#64748B]">
                {p.japaneseTitle}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#2563EB]">
              {activePassage.track} Reading · {activePassage.genre}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
              {activePassage.title}{' '}
              <span className="font-sans text-lg font-bold text-[#64748B]">
                ({activePassage.japaneseTitle})
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakJapanese(activePassage.paragraphs.join(' '), {
                  slow: false,
                })
              }
              className="btn-tactile-indigo inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>Listen Aloud</span>
            </button>
            <button
              type="button"
              onClick={() =>
                speakJapanese(activePassage.paragraphs.join(' '), {
                  slow: true,
                })
              }
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 py-2 text-xs font-bold text-[#475569] hover:border-[#2563EB]"
            >
              Slow
            </button>
            {activePassage.furiganaParagraphs && (
              <button
                type="button"
                onClick={onToggleFurigana}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  showReadingFurigana
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB]'
                }`}
              >
                <span>{showReadingFurigana ? 'Hide Furigana' : 'Kana Reading'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleRomaji}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
            >
              {showReadingRomaji ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showReadingRomaji ? 'Hide Support' : 'Translation & Romaji'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 space-y-4">
          {activePassage.paragraphs.map((para, i) => (
            <div key={i} className="space-y-1">
              <p className="font-sans text-lg leading-relaxed font-medium text-[#172033]">
                {para}
              </p>
              {showReadingFurigana && activePassage.furiganaParagraphs?.[i] && (
                <p className="font-sans text-sm leading-relaxed text-[#2563EB]">
                  {activePassage.furiganaParagraphs[i]}
                </p>
              )}
            </div>
          ))}
          {showReadingRomaji &&
            (() => {
              const englishParas = resolveReadingParagraphs(
                activePassage.englishParagraphs,
                activePassage.englishTranslation,
                activePassage.paragraphs.length
              );
              const romajiParas = resolveReadingParagraphs(
                activePassage.romajiParagraphs,
                activePassage.romajiSummary,
                activePassage.paragraphs.length
              );
              return (
                <div className="mt-3 space-y-3 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
                  {englishParas.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-bold text-[#172033]">English Meaning</p>
                      {englishParas.map((para, pIdx) => (
                        <p key={`en-${pIdx}`} className="text-[#334155]">
                          {para}
                        </p>
                      ))}
                    </div>
                  )}
                  {romajiParas.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-bold text-[#172033]">Romaji Guide</p>
                      {romajiParas.map((para, pIdx) => (
                        <p
                          key={`ro-${pIdx}`}
                          className="font-mono text-[11.5px] leading-relaxed text-[#475569]"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
        </div>

        {/* Key Glossary */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Passage Glossary
            </p>
            {readingMode === 'challenge' && (
              <button
                type="button"
                onClick={onToggleChallengeGlossary}
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                {showChallengeGlossary ? 'Hide Glossary' : 'Reveal Glossary Hint'}
              </button>
            )}
          </div>
          {(readingMode === 'study' || showChallengeGlossary) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {activePassage.glossary.map((g, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs"
                >
                  <span className="font-sans font-bold text-[#172033]">
                    {g.term}
                  </span>{' '}
                  <span className="text-[#2563EB]">({g.reading})</span> —{' '}
                  <span className="text-[#475569]">{g.meaning}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comprehension Questions */}
        <div className="space-y-4 border-t border-[#EDF2F9] pt-5">
          <h3 className="font-display text-base font-extrabold text-[#172033]">
            Comprehension Check
          </h3>
          {activePassage.questions.map((q, qIdx) => {
            const picked = readingAnswers[q.id];
            const isCorrect = picked === q.correctOptionId;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 space-y-3"
              >
                <p className="font-display text-sm font-bold text-[#172033]">
                  Q{qIdx + 1}. {q.prompt}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {orderOptionsDeterministically(
                    q.options,
                    `reading:${activePassage.id}:${q.id}`
                  ).map((opt) => {
                    const selected = picked === opt.id;
                    const rightOpt = opt.id === q.correctOptionId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(picked)}
                        onClick={() => {
                          if (readingAnswers[q.id]) return;
                          const xpDelta = rightOpt ? 20 : 5;
                          onAnswerQuestion(q.id, opt.id, rightOpt, xpDelta);
                          playFeedbackTone(rightOpt ? 'correct' : 'encourage');
                        }}
                        className={`min-h-[48px] rounded-xl px-4 py-2.5 text-left text-sm font-bold transition-colors ${
                          picked && rightOpt
                            ? 'border-2 border-[#16A34A] bg-[#ECFDF3] text-[#14532D]'
                            : selected && !rightOpt
                              ? 'border-2 border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                              : 'tile-tactile text-[#172033]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <p
                    className={`text-xs font-semibold ${
                      isCorrect ? 'text-[#15803D]' : 'text-[#B45309]'
                    }`}
                  >
                    {isCorrect ? 'Correct (+20 XP) · ' : 'Review (+5 XP) · '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <SupplementaryResourcesBar
        domain="reading"
        heading="Optional graded reading resources"
        compact
      />
    </section>
  );
};
