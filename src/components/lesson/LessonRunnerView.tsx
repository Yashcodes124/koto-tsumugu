import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AchievementDefinition,
  CharacterMood,
  LessonDefinition,
  LessonExercise,
} from '../../types/adventure';
import { CHARACTERS, pickCharacterLine } from '../../data/characters';
import { LESSONS, WORLD_REGIONS } from '../../data/curriculum';
import { checkSentenceSequence } from '../../utils/progression';
import { orderOptionsDeterministically } from '../../utils/optionOrder';
import { playFeedbackTone, speakJapanese, stopJapaneseSpeech } from '../../utils/audio';
import { CompanionAvatar } from '../character/CompanionAvatar';
import {
  AnimatedProgressBar,
  CelebrationBurst,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
} from '../ui/AdventureMotion';

export interface LessonCompletionOutcome {
  xpEarned: number;
  accuracy: number;
  newlyUnlockedLessonIds: string[];
  newlyUnlockedAchievements: AchievementDefinition[];
}

interface LessonRunnerViewProps {
  lesson: LessonDefinition;
  onComplete: (
    lesson: LessonDefinition,
    correctCount: number,
    totalCount: number
  ) => LessonCompletionOutcome;
  onExit: () => void;
  onStartNextLesson: (nextLesson: LessonDefinition) => void;
}

type StageKind = 'intro' | 'examples' | 'exercise' | 'celebration';

export const LessonRunnerView: React.FC<LessonRunnerViewProps> = ({
  lesson,
  onComplete,
  onExit,
  onStartNextLesson,
}) => {
  const [stage, setStage] = useState<StageKind>('intro');
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
    detail: string;
  } | null>(null);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [attemptedIndices, setAttemptedIndices] = useState<Record<number, boolean>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<LessonCompletionOutcome | null>(null);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
    };
  }, []);

  const guide = CHARACTERS[lesson.guideCharacter];
  const region =
    WORLD_REGIONS.find((r) => r.id === lesson.regionId) ?? WORLD_REGIONS[0];
  const totalExercises = lesson.exercises.length;
  const currentExercise: LessonExercise | undefined = lesson.exercises[exerciseIdx];
  const displayedOptions = useMemo(
    () =>
      currentExercise?.options
        ? orderOptionsDeterministically(
            currentExercise.options,
            `${lesson.id}:${currentExercise.id}`
          )
        : [],
    [currentExercise, lesson.id]
  );

  // Progress steps: Intro (1) + Examples (1) + Exercises (N)
  const totalSteps = 2 + totalExercises;
  const currentStepNumber =
    stage === 'intro'
      ? 1
      : stage === 'examples'
        ? 2
        : stage === 'exercise'
          ? 2 + exerciseIdx + (feedback?.correct ? 1 : 0)
          : totalSteps;

  const handleSpeak = (id: string, text: string, slow = false) => {
    speakJapanese(text, {
      slow,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

  const resetExerciseInteraction = () => {
    setSelectedOptionId(null);
    setBuiltTiles([]);
    setFeedback(null);
  };

  const handleToggleTile = (tileIndex: number) => {
    if (feedback?.correct) return;
    playFeedbackTone('tap');
    setFeedback(null);
    setBuiltTiles((prev) =>
      prev.includes(tileIndex)
        ? prev.filter((i) => i !== tileIndex)
        : [...prev, tileIndex]
    );
  };

  const handleCheckAnswer = () => {
    if (!currentExercise) return;

    let isCorrect = false;
    if (currentExercise.kind === 'sentence_build') {
      const tiles = currentExercise.wordTiles ?? [];
      const builtWords = builtTiles.map((idx) => tiles[idx]);
      isCorrect = checkSentenceSequence(
        builtWords,
        currentExercise.correctSequence ?? []
      );
    } else {
      isCorrect = selectedOptionId === currentExercise.correctOptionId;
    }

    const isFirstAttempt = !attemptedIndices[exerciseIdx];
    if (isFirstAttempt) {
      setAttemptedIndices((prev) => ({ ...prev, [exerciseIdx]: true }));
      if (isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }

    if (isCorrect) {
      playFeedbackTone('correct');
      if (currentExercise.audioText) {
        speakJapanese(currentExercise.audioText);
      }
      setFeedback({
        correct: true,
        message: pickCharacterLine(guide.correctLines, exerciseIdx),
        detail: currentExercise.explanation,
      });
    } else {
      playFeedbackTone('encourage');
      setFeedback({
        correct: false,
        message: pickCharacterLine(guide.encourageLines, exerciseIdx),
        detail: currentExercise.explanation,
      });
    }
  };

  const handleContinueAfterExercise = () => {
    if (exerciseIdx + 1 < totalExercises) {
      setExerciseIdx((i) => i + 1);
      resetExerciseInteraction();
    } else {
      const finalCorrect = Math.max(1, firstTryCorrectCount);
      const result = onComplete(lesson, finalCorrect, totalExercises);
      setOutcome(result);
      setStage('celebration');
      playFeedbackTone('celebrate');
    }
  };

  const canCheck =
    currentExercise?.kind === 'sentence_build'
      ? builtTiles.length > 0
      : selectedOptionId !== null;

  const companionMood: CharacterMood =
    stage === 'celebration'
      ? 'celebrating'
      : feedback
        ? feedback.correct
          ? 'celebrating'
          : 'encouraging'
        : stage === 'intro' || stage === 'examples'
          ? 'explaining'
          : currentExercise?.kind === 'audio_match'
            ? 'listening'
            : 'happy';

  const nextPlayableLesson = LESSONS.find(
    (l) => l.order === lesson.order + 1 && l.isPlayable
  );

  return (
    <div className="mx-auto max-w-[820px] space-y-6 pb-8">
      {/* Top Lesson HUD */}
      <div className="flex items-center gap-4 rounded-2xl border border-[#DCE4F0] bg-white px-4 py-3.5 sm:px-5">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to journey"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] text-[#475569] transition-colors hover:bg-[#F6F8FC] hover:text-[#172033] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="truncate font-display font-bold text-[#172033]">
              {lesson.title}{' '}
              <span className="font-sans font-normal text-[#64748B]">
                · {region.name}
              </span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#2563EB] shrink-0">
              +{lesson.xpReward} XP
            </span>
          </div>
          <AnimatedProgressBar
            value={currentStepNumber}
            max={totalSteps}
            heightClass="h-2.5"
            colorClass="bg-[#16A34A]"
            label="Lesson completion progress"
          />
        </div>
      </div>

      {/* Main Lesson Stage */}
      <AnimatePresence mode="wait">
        {stage === 'intro' ? (
          <motion.section
            key="intro"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-sm"
          >
            <div className="relative h-44 w-full overflow-hidden sm:h-52">
              <img
                src={region.sceneImage}
                alt={`${region.name} scenic backdrop`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs font-semibold text-white/80">
                  Step 1 of {totalSteps} · Quick Explanation
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                  {lesson.introTitle}
                </h1>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <CompanionAvatar
                  characterId={lesson.guideCharacter}
                  mood="explaining"
                  size="lg"
                />
                <div className="flex-1 space-y-3">
                  <p className="text-xs font-bold text-[#2563EB]">
                    {guide.name} ({guide.japaneseName}) explains:
                  </p>
                  <p className="text-base leading-relaxed text-[#172033]">
                    {lesson.introSummary}
                  </p>
                  <div className="rounded-2xl border border-[#FEF3C7] bg-[#FFFBEB] p-4 text-sm text-[#92400E]">
                    <span className="font-display font-bold">Traveler Tip: </span>
                    {lesson.culturalTip}
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#EDF2F9] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    playFeedbackTone('tap');
                    setStage('examples');
                  }}
                  className="btn-tactile-indigo inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
                >
                  <span>See &amp; Hear Examples</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>
        ) : null}

        {stage === 'examples' ? (
          <motion.section
            key="examples"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  Step 2 of {totalSteps} · Script, Romaji &amp; Audio
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                  Tap any card to hear natural Japanese
                </h2>
              </div>
              <CompanionAvatar
                characterId={lesson.guideCharacter}
                mood={speakingId ? 'listening' : 'explaining'}
                size="sm"
              />
            </div>

            <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {lesson.examples.map((ex) => {
                const isSpeaking = speakingId === ex.id;
                return (
                  <div
                    key={ex.id}
                    className={`rounded-2xl border-2 p-4 transition-colors ${
                      isSpeaking
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFD]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-sans text-2xl font-bold tracking-wide text-[#172033]">
                          {ex.japanese}
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-semibold text-[#2563EB]">
                          {ex.romaji}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSpeak(ex.id, ex.audioText, false)}
                          aria-label={`Play audio for ${ex.romaji}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-[#2563EB] transition-colors hover:bg-[#EFF6FF]"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSpeak(ex.id, ex.audioText, true)}
                          aria-label={`Play slow audio for ${ex.romaji}`}
                          className="inline-flex h-10 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white px-2.5 text-xs font-bold text-[#475569] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                        >
                          Slow
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#172033]">
                      {ex.english}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">{ex.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#EDF2F9] pt-5">
              <button
                type="button"
                onClick={() => setStage('intro')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F6F8FC]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Explanation</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playFeedbackTone('tap');
                  setStage('exercise');
                }}
                className="btn-tactile-torii inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
              >
                <span>Start Interactive Practice</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.section>
        ) : null}

        {stage === 'exercise' && currentExercise ? (
          <motion.section
            key={`exercise-${currentExercise.id}`}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Header & Companion */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E5484D]">
                  {currentExercise.phase === 'assessment'
                    ? 'Quick Assessment Check'
                    : 'Interactive Practice'}{' '}
                  · Question {exerciseIdx + 1} of {totalExercises}
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033] sm:text-2xl">
                  {currentExercise.prompt}
                </h2>
              </div>
              <CompanionAvatar
                characterId={lesson.guideCharacter}
                mood={companionMood}
                size="md"
              />
            </div>

            {/* Optional Japanese Cue & Audio Controls */}
            {currentExercise.japaneseCue || currentExercise.audioText ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-4 sm:p-5">
                <div>
                  {currentExercise.japaneseCue ? (
                    <p className="font-sans text-2xl font-bold tracking-wide text-[#172033] sm:text-3xl">
                      {currentExercise.japaneseCue}
                    </p>
                  ) : (
                    <p className="text-sm font-semibold text-[#475569]">
                      Listen carefully to the Japanese audio cue
                    </p>
                  )}
                  {currentExercise.romajiHint ? (
                    <p className="mt-1 font-mono text-xs text-[#64748B]">
                      Hint: {currentExercise.romajiHint}
                    </p>
                  ) : null}
                </div>

                {currentExercise.audioText ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(currentExercise.id, currentExercise.audioText!, false)
                      }
                      className="btn-tactile-indigo inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(currentExercise.id, currentExercise.audioText!, true)
                      }
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs font-bold text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8]"
                    >
                      Slow
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Interactive Answer Area */}
            {currentExercise.kind === 'sentence_build' ? (
              <div className="mt-6 space-y-5">
                {/* Sentence assembly tray */}
                <div
                  aria-label="Constructed Japanese sentence"
                  className="min-h-[76px] rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFD] p-3.5"
                >
                  {builtTiles.length === 0 ? (
                    <p className="py-2 text-sm text-[#64748B]">
                      Tap the Japanese blocks below in order to build your sentence...
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {builtTiles.map((tileIdx, pos) => {
                        const word = currentExercise.wordTiles?.[tileIdx] ?? '';
                        return (
                          <motion.button
                            key={`${tileIdx}-${pos}`}
                            type="button"
                            layout
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={SPRING_SNAPPY}
                            onClick={() => handleToggleTile(tileIdx)}
                            className="inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#2563EB] bg-[#EFF6FF] px-4 py-2 font-sans text-base font-bold text-[#1D4ED8]"
                          >
                            {word}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Word bank tiles */}
                <div className="flex flex-wrap gap-2.5">
                  {(currentExercise.wordTiles ?? []).map((word, idx) => {
                    const isUsed = builtTiles.includes(idx);
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={isUsed || feedback?.correct === true}
                        onClick={() => handleToggleTile(idx)}
                        className={`min-h-[46px] rounded-xl px-4 py-2.5 font-sans text-base font-bold transition-all ${
                          isUsed
                            ? 'border-2 border-[#E2E8F0] bg-[#EDF2F9] text-[#94A3B8] cursor-default'
                            : 'tile-tactile text-[#172033]'
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>

                {builtTiles.length > 0 && !feedback?.correct ? (
                  <button
                    type="button"
                    onClick={() => {
                      setBuiltTiles([]);
                      setFeedback(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear tiles</span>
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {displayedOptions.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showCorrect =
                    feedback?.correct && opt.id === currentExercise.correctOptionId;
                  const showWrong =
                    feedback && !feedback.correct && isSelected;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={feedback?.correct === true}
                      onClick={() => {
                        playFeedbackTone('tap');
                        setSelectedOptionId(opt.id);
                        setFeedback(null);
                      }}
                      className={`flex min-h-[64px] flex-col items-start justify-center rounded-2xl px-5 py-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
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
                        <span className="mt-0.5 text-xs font-medium text-[#64748B]">
                          {opt.sublabel}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Immediate Encouraging / Celebratory Feedback Banner */}
            <AnimatePresence>
              {feedback ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={SPRING_SNAPPY}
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
                        {feedback.correct ? 'Correct · ' : 'Keep Going · '}
                        {feedback.message}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed">
                        {feedback.detail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Footer Action */}
            <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#EDF2F9] pt-5">
              {feedback?.correct ? (
                <button
                  type="button"
                  onClick={handleContinueAfterExercise}
                  className="btn-tactile-matcha inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
                >
                  <span>
                    {exerciseIdx + 1 < totalExercises
                      ? 'Next Question'
                      : 'Finish Lesson'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheckAnswer}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap ${
                    canCheck
                      ? 'btn-tactile-torii'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  <span>{feedback ? 'Try Again' : 'Check Answer'}</span>
                </button>
              )}
            </div>
          </motion.section>
        ) : null}

        {stage === 'celebration' && outcome ? (
          <motion.section
            key="celebration"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING_SNAPPY}
            className="relative overflow-hidden rounded-3xl border-2 border-[#86EFAC] bg-white p-6 text-center shadow-sm sm:p-10"
          >
            <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center">
              <div className="relative flex items-center justify-center px-16 py-4">
                <CelebrationBurst />
                <CompanionAvatar
                  characterId="mochi"
                  mood="celebrating"
                  size="xl"
                  className="relative z-10"
                />
              </div>

              <p className="mt-3 font-display text-xs font-bold text-[#16A34A]">
                Omedetou · Lesson Complete
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold text-[#172033]">
                {lesson.title} Mastered!
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {CHARACTERS.mochi.celebrateLine}
              </p>

              {/* Reward Stat Cards */}
              <div className="mt-6 grid w-full grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
                  <p className="text-xs font-semibold text-[#B45309]">XP Earned</p>
                  <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#D97706]">
                    +{outcome.xpEarned} XP
                  </p>
                </div>
                <div className="rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-4">
                  <p className="text-xs font-semibold text-[#15803D]">Accuracy</p>
                  <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#16A34A]">
                    {outcome.accuracy}%
                  </p>
                </div>
              </div>

              {/* Newly Unlocked Lessons / Achievements */}
              {outcome.newlyUnlockedLessonIds.length > 0 ||
              outcome.newlyUnlockedAchievements.length > 0 ? (
                <div className="mt-5 w-full space-y-2.5 text-left">
                  {outcome.newlyUnlockedLessonIds.map((unlockedId) => {
                    const unlocked = LESSONS.find((l) => l.id === unlockedId);
                    if (!unlocked) return null;
                    return (
                      <div
                        key={unlockedId}
                        className="flex items-center gap-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5 text-sm"
                      >
                        <Sparkles className="h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                        <span>
                          <strong className="font-display text-[#1E3A8A]">
                            New Quest Unlocked:
                          </strong>{' '}
                          {unlocked.title} ({unlocked.japaneseSubtitle})
                        </span>
                      </div>
                    );
                  })}

                  {outcome.newlyUnlockedAchievements.map((badge) => (
                    <div
                      key={badge.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#FBCFE8] bg-[#FDF2F8] p-3.5 text-sm"
                    >
                      <Sparkles className="h-5 w-5 shrink-0 text-[#DB2777]" aria-hidden="true" />
                      <span>
                        <strong className="font-display text-[#9D174D]">
                          Achievement Unlocked:
                        </strong>{' '}
                        {badge.title} (+{badge.xpBonus} bonus XP)
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {nextPlayableLesson ? (
                  <button
                    type="button"
                    onClick={() => onStartNextLesson(nextPlayableLesson)}
                    className="btn-tactile-torii inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <span>Next: {nextPlayableLesson.title}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-3 font-display text-sm font-bold text-[#172033] hover:border-[#2563EB] hover:bg-[#EFF6FF] whitespace-nowrap"
                >
                  <span>Return to Journey</span>
                </button>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
