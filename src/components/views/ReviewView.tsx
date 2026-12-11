import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { LearnerProgress } from '../../types/adventure';
import { getReviewDeck } from '../../utils/progression';
import { playFeedbackTone, speakJapanese } from '../../utils/audio';
import { CharacterSpeechCard } from '../character/CompanionAvatar';
import { AnimatedProgressBar, EASE_OUT_EXPO } from '../ui/AdventureMotion';

interface ReviewViewProps {
  progress: LearnerProgress;
  onRecordReview: (itemId: string, remembered: boolean) => void;
  onGoToJourney: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  progress,
  onRecordReview,
  onGoToJourney,
}) => {
  const deck = getReviewDeck(progress);
  const [filter, setFilter] = useState<'due' | 'all'>('due');
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const filteredDeck =
    filter === 'due' ? deck.filter((d) => d.entry.needsReview) : deck;
  const activeCard =
    filteredDeck[cardIndex % Math.max(1, filteredDeck.length)] ?? null;
  const dueCount = deck.filter((d) => d.entry.needsReview).length;

  const handleGrade = (remembered: boolean) => {
    if (!activeCard) return;
    playFeedbackTone(remembered ? 'correct' : 'encourage');
    onRecordReview(activeCard.seed.id, remembered);
    setReviewedCount((c) => c + 1);
    setRevealed(false);
    setCardIndex((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#E5484D]">
            Memory Refresh · Spaced Practice
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
            Review Sanctuary
          </h1>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setFilter('due');
              setCardIndex(0);
              setRevealed(false);
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              filter === 'due'
                ? 'bg-[#E5484D] text-white'
                : 'text-[#475569] hover:text-[#172033]'
            }`}
          >
            Needs Revision ({dueCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setCardIndex(0);
              setRevealed(false);
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:text-[#172033]'
            }`}
          >
            All Learned ({deck.length})
          </button>
        </div>
      </div>

      <CharacterSpeechCard
        characterId="mochi"
        mood={dueCount === 0 ? 'celebrating' : 'happy'}
        message={
          dueCount > 0
            ? `A quick two-minute refresh locks Japanese words into long-term memory! You have ${dueCount} item${dueCount === 1 ? '' : 's'} ready for revision.`
            : 'Amazing! Every unlocked item is fresh in your memory. Switch to All Learned to polish them again or start a new quest on the Japan map!'
        }
        compact
      />

      {/* Interactive Recall Card Stage */}
      {activeCard ? (
        <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span className="capitalize">
              {activeCard.seed.category} · Strength {activeCard.entry.strength}/5
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#2563EB]">
              {reviewedCount} reviewed this session
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard.seed.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="mt-6 flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] px-6 py-10 text-center"
            >
              <p className="font-sans text-4xl font-bold tracking-wide text-[#172033] sm:text-5xl">
                {activeCard.seed.japanese}
              </p>

              <button
                type="button"
                onClick={() => speakJapanese(activeCard.seed.japanese)}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Hear Pronunciation</span>
              </button>

              {revealed ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 w-full max-w-md space-y-2 border-t border-[#DCE4F0] pt-5"
                >
                  <p className="font-mono text-sm font-semibold text-[#2563EB]">
                    {activeCard.seed.romaji}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#172033]">
                    {activeCard.seed.english}
                  </p>
                  <div className="mt-3 rounded-xl bg-white p-3.5 text-left border border-[#E2E8F0]">
                    <p className="font-sans text-sm font-bold text-[#172033]">
                      {activeCard.seed.exampleSentence}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {activeCard.seed.exampleEnglish}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playFeedbackTone('tap');
                    setRevealed(true);
                  }}
                  className="btn-tactile-indigo mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Reveal Meaning &amp; Example</span>
                </button>
              )}
            </motion.div>
          </AnimatePresence>

          {revealed ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleGrade(false)}
                className="tile-tactile flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-sm font-bold text-[#B45309]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Still Learning (+5 XP)</span>
              </button>
              <button
                type="button"
                onClick={() => handleGrade(true)}
                className="btn-tactile-matcha flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display text-sm font-bold"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Got It! (+10 XP)</span>
              </button>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="rounded-3xl border-2 border-[#BBF7D0] bg-white p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#16A34A]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-extrabold text-[#172033]">
            Your Revision Queue Is Clear!
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Complete more lessons on the Learning Journey map to collect new vocabulary and grammar cards.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onGoToJourney}
              className="btn-tactile-torii inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
            >
              Explore Learning Journey
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2.5 font-display text-sm font-bold text-[#172033]"
            >
              Browse All Learned Cards
            </button>
          </div>
        </section>
      )}

      {/* Learned Concept Inventory */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#172033]">
            Concept Strength Overview
          </h2>
          <span className="text-xs text-[#64748B]">
            {deck.length} unlocked items
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#EDF2F9]">
          {deck.map(({ seed, entry }) => (
            <div
              key={seed.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-sans text-lg font-bold text-[#172033]">
                    {seed.japanese}
                  </span>
                  <span className="font-mono text-xs text-[#2563EB]">
                    {seed.romaji}
                  </span>
                  <span className="text-sm text-[#475569]">— {seed.english}</span>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {seed.category} · {entry.needsReview ? 'Due for revision' : 'Fresh in memory'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-24">
                  <AnimatedProgressBar
                    value={entry.strength}
                    max={5}
                    heightClass="h-2"
                    colorClass={entry.strength >= 4 ? 'bg-[#16A34A]' : 'bg-[#F59E0B]'}
                    label={`Memory strength for ${seed.romaji}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(seed.japanese)}
                  aria-label={`Play audio for ${seed.romaji}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE4F0] text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
