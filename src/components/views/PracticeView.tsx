import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { PracticeCategory } from '../../types/adventure';
import { CHARACTERS, pickCharacterLine } from '../../data/characters';
import { PRACTICE_QUESTIONS } from '../../data/practiceData';
import { checkSentenceSequence } from '../../utils/progression';
import { playFeedbackTone, speakJapanese } from '../../utils/audio';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { AnimatedProgressBar, EASE_OUT_EXPO, SPRING_SNAPPY } from '../ui/AdventureMotion';

interface PracticeViewProps {
  onEarnPracticeXp: (xp: number, markComplete?: boolean) => void;
}

const CATEGORIES: {
  id: PracticeCategory;
  label: string;
  japanese: string;
  description: string;
}[] = [
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    japanese: 'ことば',
    description: 'Build vivid mental connections for everyday Japanese words.',
  },
  {
    id: 'grammar',
    label: 'Grammar',
    japanese: 'ぶんぽう',
    description: 'Practice natural particles and polite sentence endings.',
  },
  {
    id: 'kanji',
    label: 'Kanji',
    japanese: 'かんじ',
    description: 'Recognize core N5 Kanji shapes, readings, and visual clues.',
  },
  {
    id: 'sentence',
    label: 'Sentence Construction',
    japanese: 'ぶんづくり',
    description: 'Snap Japanese word tiles into authentic Subject–Object–Verb order.',
  },
];

export const PracticeView: React.FC<PracticeViewProps> = ({
  onEarnPracticeXp,
}) => {
  const [category, setCategory] = useState<PracticeCategory>('vocabulary');
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
    detail: string;
  } | null>(null);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const questions = PRACTICE_QUESTIONS.filter((q) => q.category === category);
  const current = questions[index];
  const activeMeta = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];

  const handleSwitchCategory = (nextCat: PracticeCategory) => {
    setCategory(nextCat);
    setIndex(0);
    setSelectedId(null);
    setBuiltTiles([]);
    setFeedback(null);
    setSessionXp(0);
    setSessionDone(false);
  };

  const handleToggleTile = (tileIdx: number) => {
    if (feedback?.correct) return;
    playFeedbackTone('tap');
    setFeedback(null);
    setBuiltTiles((prev) =>
      prev.includes(tileIdx)
        ? prev.filter((i) => i !== tileIdx)
        : [...prev, tileIdx]
    );
  };

  const handleCheck = () => {
    if (!current) return;
    const isCorrect =
      current.kind === 'sentence'
        ? checkSentenceSequence(
            builtTiles.map((i) => (current.wordTiles ?? [])[i]),
            current.correctSequence ?? []
          )
        : selectedId === current.correctOptionId;

    if (isCorrect) {
      playFeedbackTone('correct');
      if (current.audioText) speakJapanese(current.audioText);
      const isLast = index + 1 >= questions.length;
      onEarnPracticeXp(current.xpReward, isLast);
      setSessionXp((x) => x + current.xpReward);
      setFeedback({
        correct: true,
        message: pickCharacterLine(CHARACTERS.ren.correctLines, index),
        detail: current.explanation,
      });
    } else {
      playFeedbackTone('encourage');
      setFeedback({
        correct: false,
        message: pickCharacterLine(CHARACTERS.mochi.encourageLines, index),
        detail: current.explanation,
      });
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setBuiltTiles([]);
      setFeedback(null);
    } else {
      setSessionDone(true);
      playFeedbackTone('celebrate');
    }
  };

  const canCheck =
    current?.kind === 'sentence' ? builtTiles.length > 0 : selectedId !== null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#2563EB]">
          Interactive Dojo · Skill Drills
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
          Practice Studio
        </h1>
      </div>

      {/* Category Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Practice categories"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#DCE4F0] bg-white p-2"
      >
        {CATEGORIES.map((cat) => {
          const active = cat.id === category;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSwitchCategory(cat.id)}
              className={`min-h-[42px] flex-1 rounded-xl px-4 py-2.5 font-display text-sm font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[#F6F8FC] hover:text-[#172033]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Active Drill Card */}
      <AnimatePresence mode="wait">
        {sessionDone ? (
          <motion.section
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING_SNAPPY}
            className="rounded-3xl border-2 border-[#86EFAC] bg-white p-8 text-center"
          >
            <div className="mx-auto flex max-w-md flex-col items-center">
              <CompanionAvatar characterId="mochi" mood="celebrating" size="lg" />
              <p className="mt-4 text-xs font-bold text-[#16A34A]">
                Practice Complete · {activeMeta.label}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                You earned +{sessionXp} XP!
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                Your {activeMeta.label.toLowerCase()} instincts are growing stronger with every round.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSwitchCategory(category)}
                  className="btn-tactile-indigo inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Practice Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = CATEGORIES.findIndex((c) => c.id === category);
                    const next = CATEGORIES[(idx + 1) % CATEGORIES.length];
                    handleSwitchCategory(next.id);
                  }}
                  className="btn-tactile-torii inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                >
                  <span>Try Next Activity</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>
        ) : current ? (
          <motion.section
            key={`${category}-${current.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Header + Progress */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">
                  {activeMeta.label} ({activeMeta.japanese}) · {current.track} · Exercise{' '}
                  {index + 1} of {questions.length}
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033] sm:text-2xl">
                  {current.prompt}
                </h2>
              </div>
              <CompanionAvatar
                characterId={category === 'grammar' || category === 'sentence' ? 'ren' : 'mochi'}
                mood={
                  feedback
                    ? feedback.correct
                      ? 'celebrating'
                      : 'encouraging'
                    : 'explaining'
                }
                size="md"
              />
            </div>

            <div className="mt-4">
              <AnimatedProgressBar
                value={index + (feedback?.correct ? 1 : 0)}
                max={questions.length}
                heightClass="h-2"
                colorClass="bg-[#2563EB]"
                label={`${activeMeta.label} progress`}
              />
            </div>

            {/* Kanji Spotlight Showcase */}
            {current.kanjiMeta ? (
              <div className="mt-6 grid items-center gap-5 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 sm:grid-cols-12">
                <div className="flex h-32 items-center justify-center rounded-2xl border-2 border-[#BFDBFE] bg-white sm:col-span-4">
                  <span className="font-sans text-7xl font-bold text-[#172033]">
                    {current.kanjiMeta.character}
                  </span>
                </div>
                <div className="space-y-2 sm:col-span-8">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[#475569]">
                    <span>
                      <strong className="text-[#172033]">On’yomi:</strong>{' '}
                      {current.kanjiMeta.onyomi}
                    </span>
                    <span>
                      <strong className="text-[#172033]">Kun’yomi:</strong>{' '}
                      {current.kanjiMeta.kunyomi}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    <strong className="text-[#172033]">Visual clue: </strong>
                    {current.kanjiMeta.radicalHint}
                  </p>
                  {current.audioText ? (
                    <button
                      type="button"
                      onClick={() => speakJapanese(current.audioText!)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Hear reading</span>
                    </button>
                  ) : null}
                </div>
              </div>
            ) : current.japaneseCue || current.audioText ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-4 sm:p-5">
                <div>
                  {current.japaneseCue ? (
                    <p className="font-sans text-2xl font-bold text-[#172033]">
                      {current.japaneseCue}
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-[#475569]">
                      {activeMeta.description}
                    </p>
                  )}
                  {current.romajiHint ? (
                    <p className="mt-1 font-mono text-xs text-[#64748B]">
                      {current.romajiHint}
                    </p>
                  ) : null}
                </div>
                {current.audioText ? (
                  <button
                    type="button"
                    onClick={() => speakJapanese(current.audioText!)}
                    className="btn-tactile-indigo inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Play Audio</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Interactive Choice or Sentence Builder */}
            {current.kind === 'sentence' ? (
              <div className="mt-6 space-y-4">
                <div className="min-h-[72px] rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFD] p-3.5">
                  {builtTiles.length === 0 ? (
                    <p className="py-2 text-sm text-[#64748B]">
                      Click tiles below in Japanese word order...
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {builtTiles.map((tileIdx, pos) => (
                        <button
                          key={`${tileIdx}-${pos}`}
                          type="button"
                          onClick={() => handleToggleTile(tileIdx)}
                          className="min-h-[44px] rounded-xl border-2 border-[#2563EB] bg-[#EFF6FF] px-4 py-2 font-sans text-base font-bold text-[#1D4ED8]"
                        >
                          {(current.wordTiles ?? [])[tileIdx]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {(current.wordTiles ?? []).map((tile, idx) => {
                    const used = builtTiles.includes(idx);
                    return (
                      <button
                        key={`${tile}-${idx}`}
                        type="button"
                        disabled={used || feedback?.correct === true}
                        onClick={() => handleToggleTile(idx)}
                        className={`min-h-[46px] rounded-xl px-4 py-2.5 font-sans text-base font-bold ${
                          used
                            ? 'border-2 border-[#E2E8F0] bg-[#EDF2F9] text-[#94A3B8]'
                            : 'tile-tactile text-[#172033]'
                        }`}
                      >
                        {tile}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(current.options ?? []).map((opt) => {
                  const isSelected = selectedId === opt.id;
                  const showCorrect =
                    feedback?.correct && opt.id === current.correctOptionId;
                  const showWrong = feedback && !feedback.correct && isSelected;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={feedback?.correct === true}
                      onClick={() => {
                        playFeedbackTone('tap');
                        setSelectedId(opt.id);
                        setFeedback(null);
                      }}
                      className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl px-5 py-3.5 text-left ${
                        showCorrect
                          ? 'border-2 border-[#16A34A] border-b-4 bg-[#ECFDF3] text-[#14532D]'
                          : showWrong
                            ? 'border-2 border-[#D97706] border-b-4 bg-[#FFFBEB] text-[#92400E]'
                            : isSelected
                              ? 'border-2 border-[#2563EB] border-b-4 bg-[#EFF6FF] text-[#1E3A8A]'
                              : 'tile-tactile text-[#172033]'
                      }`}
                    >
                      <span className="font-sans text-lg font-bold">
                        {opt.label}
                      </span>
                      {opt.sublabel ? (
                        <span className="text-xs font-medium text-[#64748B]">
                          {opt.sublabel}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback Banner */}
            {feedback ? (
              <div
                role="status"
                className={`mt-6 rounded-2xl border-2 p-4 ${
                  feedback.correct
                    ? 'border-[#86EFAC] bg-[#ECFDF3] text-[#14532D]'
                    : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {feedback.correct ? (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="font-display text-sm font-extrabold">
                      {feedback.correct ? `+${current.xpReward} XP · ` : 'Try Again · '}
                      {feedback.message}
                    </p>
                    <p className="mt-1 text-sm">{feedback.detail}</p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-7 flex items-center justify-between border-t border-[#EDF2F9] pt-5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] tabular-nums">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                +{current.xpReward} XP per prompt
              </span>

              {feedback?.correct ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-tactile-matcha inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                >
                  <span>
                    {index + 1 < questions.length ? 'Next Exercise' : 'Finish Set'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className={`inline-flex min-h-[44px] items-center rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap ${
                    canCheck
                      ? 'btn-tactile-torii'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  {feedback ? 'Try Again' : 'Check Answer'}
                </button>
              )}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
