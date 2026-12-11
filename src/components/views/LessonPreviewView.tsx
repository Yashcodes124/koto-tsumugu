import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, AlertCircle, RotateCcw, Grid2x2 } from 'lucide-react';
import type {
  CuratedLesson,
  FuriganaPolicy,
  LearningModeId,
  SessionConfig,
} from '../../types/koto';
import {
  LEARNING_EXPERIENCES,
  LEARNING_MODES,
  LESSON_PREVIEW_ITEMS,
} from '../../data/kotoData';
import { calculateCompletionPercent } from '../../utils/studyLogic';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { LinearProgress } from '../ui/ProgressIndicators';
import { KOTO_EASE, WashiAtmosphereLayer } from '../ui/MotionPrimitives';
import { FuriganaText } from '../lesson/FuriganaText';
import { PitchAccentLine } from '../lesson/PitchAccentLine';

export interface LessonPreviewViewProps {
  sessionConfig: SessionConfig;
  activeLesson: CuratedLesson;
  onUpdateConfig: (next: SessionConfig) => void;
  onCompletePreview: (lessonId: string, minutesEarned: number) => void;
  onReturnDashboard: () => void;
}

const FURIGANA_MODES: { id: FuriganaPolicy; label: string }[] = [
  { id: 'always', label: 'Full Furigana' },
  { id: 'tap', label: 'Tap to Reveal' },
  { id: 'hidden', label: 'Kanji Only' },
];

export function LessonPreviewView({
  sessionConfig,
  activeLesson,
  onUpdateConfig,
  onCompletePreview,
  onReturnDashboard,
}: LessonPreviewViewProps) {
  const items = LESSON_PREVIEW_ITEMS[sessionConfig.mode];
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  const safeIndex = Math.min(stepIndex, items.length - 1);
  const currentItem = items[safeIndex];
  const modeSpec = LEARNING_MODES.find((m) => m.id === sessionConfig.mode) ?? LEARNING_MODES[0];
  const experienceSpec =
    LEARNING_EXPERIENCES.find((e) => e.id === sessionConfig.experience) ??
    LEARNING_EXPERIENCES[0];

  const isAcademyHeader = sessionConfig.experience === 'academy';
  const isExploreHeader = sessionConfig.experience === 'explore';

  const handleSwitchMode = (modeId: LearningModeId) => {
    onUpdateConfig({ ...sessionConfig, mode: modeId });
    setStepIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setCorrectCount(0);
    setCompleted(false);
  };

  const handleCheckAnswer = () => {
    if (!selectedOption) return;
    setSubmitted(true);
    if (selectedOption === currentItem.correctOptionId) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (safeIndex + 1 < items.length) {
      setStepIndex(safeIndex + 1);
      setSelectedOption(null);
      setSubmitted(false);
    } else {
      setCompleted(true);
      onCompletePreview(activeLesson.id, sessionConfig.durationMinutes);
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setCorrectCount(0);
    setCompleted(false);
  };

  const progressValue = completed
    ? 100
    : calculateCompletionPercent(safeIndex + (submitted ? 1 : 0), items.length);
  const isCorrect = submitted && selectedOption === currentItem.correctOptionId;

  return (
    <div className="space-y-8">
      {/* Experience-Tuned Lesson Context Banner */}
      <div
        className={[
          'relative overflow-hidden rounded-[8px] border px-6 py-6 sm:px-8 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5',
          isAcademyHeader
            ? 'bg-mulberry text-paper border-brass/35'
            : 'bg-paper text-ink border-plum-line',
        ].join(' ')}
      >
        {isExploreHeader ? <WashiAtmosphereLayer opacityClass="opacity-[0.35]" /> : null}

        <div className="relative z-10">
          <button
            type="button"
            onClick={onReturnDashboard}
            className={`inline-flex items-center gap-1.5 text-xs mb-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-persimmon-deep ${
              isAcademyHeader ? 'text-wisteria hover:text-paper' : 'text-ink-muted hover:text-night-plum'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1
              className={`font-serif text-2xl sm:text-3xl font-medium ${
                isAcademyHeader ? 'text-paper' : 'text-night-plum'
              }`}
            >
              {modeSpec.nameEn}
            </h1>
            <span
              className={`font-serif text-base ${
                isAcademyHeader ? 'text-brass' : 'text-mulberry'
              }`}
            >
              {modeSpec.nameJp}
            </span>
          </div>

          <p
            className={`text-xs mt-1.5 ${
              isAcademyHeader ? 'text-wisteria' : 'text-ink-muted'
            }`}
          >
            {experienceSpec.nameEn} Experience · {activeLesson.volume} · Lesson{' '}
            {activeLesson.number}: {activeLesson.titleEn} ·{' '}
            <span className="font-mono tabular-nums">{sessionConfig.durationMinutes} min</span>
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Preview learning mode"
          className={`relative z-10 inline-flex items-center p-1 rounded-[4px] border self-start md:self-auto ${
            isAcademyHeader
              ? 'bg-night-plum/55 border-brass/25'
              : 'bg-paper-tint border-plum-line'
          }`}
        >
          {LEARNING_MODES.map((m) => {
            const active = m.id === sessionConfig.mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchMode(m.id)}
                className={[
                  'px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                  active
                    ? isAcademyHeader
                      ? 'bg-paper text-night-plum'
                      : 'bg-paper text-night-plum shadow-[0_1px_2px_rgba(40,31,48,0.08)]'
                    : isAcademyHeader
                      ? 'text-wisteria hover:text-paper'
                      : 'text-ink-secondary hover:text-night-plum',
                ].join(' ')}
              >
                {m.index}. {m.nameEn.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Session Progress & Furigana Policy Bar */}
      <div className="bg-paper border border-plum-line rounded-[6px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 sm:max-w-md">
          <LinearProgress
            value={progressValue}
            label={`Interactive Lesson Preview · Step ${completed ? items.length : safeIndex + 1} of ${items.length}`}
            metaText={`${progressValue}%`}
            tone={completed ? 'moss' : 'persimmon'}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Furigana display policy">
          <span className="text-xs text-ink-muted mr-1.5">Furigana:</span>
          {FURIGANA_MODES.map((fm) => {
            const active = sessionConfig.furiganaPolicy === fm.id;
            return (
              <button
                key={fm.id}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateConfig({ ...sessionConfig, furiganaPolicy: fm.id })}
                className={[
                  'px-2.5 py-1.5 text-xs rounded-[4px] border cursor-pointer transition-colors whitespace-nowrap',
                  active
                    ? 'bg-night-plum text-paper border-night-plum'
                    : 'bg-mineral text-ink-secondary border-plum-line hover:text-night-plum',
                ].join(' ')}
              >
                {fm.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Study Stage */}
      <AnimatePresence mode="wait">
        {!completed ? (
          <motion.div
            key={`${sessionConfig.mode}-${safeIndex}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: KOTO_EASE }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Stage: Japanese Material Canvas (7 cols) */}
            <EditorialCard
              variant="paper"
              padding="lg"
              className="lg:col-span-7 relative overflow-hidden space-y-6"
            >
              <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-plum-line">
                <span className="text-xs text-mulberry font-medium">{currentItem.kicker}</span>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  0{safeIndex + 1} / 0{items.length}
                </span>
              </div>

              {currentItem.kanjiFocus ? (
                <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={[
                        'w-36 h-36 rounded-[4px] border border-brass/45 bg-night-plum flex items-center justify-center',
                        showGrid ? 'kanji-grid-plum' : '',
                      ].join(' ')}
                    >
                      <span className="font-serif text-[88px] leading-none text-paper">
                        {currentItem.kanjiFocus.character}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowGrid((g) => !g)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-night-plum py-1 px-2 rounded-[4px] hover:bg-paper-tint cursor-pointer"
                    >
                      <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
                    </button>
                  </div>

                  <div className="space-y-2 text-center sm:text-left">
                    <p className="font-serif text-3xl text-night-plum">
                      <FuriganaText
                        segments={currentItem.promptSegments}
                        policy={sessionConfig.furiganaPolicy}
                      />
                    </p>
                    <p className="text-sm text-ink-secondary">{currentItem.translation}</p>
                    <p className="text-xs text-ink-muted font-mono tabular-nums pt-1">
                      {currentItem.kanjiFocus.strokes} strokes · {currentItem.kanjiFocus.radicalSummary}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8 bg-mineral rounded-[6px] border border-plum-line">
                  <p className="font-serif text-2xl sm:text-[28px] text-night-plum">
                    <FuriganaText
                      segments={currentItem.promptSegments}
                      policy={sessionConfig.furiganaPolicy}
                    />
                  </p>
                  <p className="text-sm text-ink-secondary mt-4 pt-4 border-t border-plum-line">
                    {currentItem.translation}
                  </p>
                </div>
              )}

              {currentItem.pitchWord ? (
                <div className="p-5 bg-night-plum rounded-[6px] border border-dark-line">
                  <PitchAccentLine word={currentItem.pitchWord} dark />
                </div>
              ) : null}

              <div className="pt-4 border-t border-plum-line">
                <p className="text-xs text-mulberry font-medium mb-1">Editorial Note</p>
                <p className="text-sm text-ink-secondary leading-relaxed">{currentItem.note}</p>
              </div>
            </EditorialCard>

            {/* Right Deck: Comprehension Check & Actions (5 cols) */}
            <EditorialCard variant="paper" padding="lg" className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs text-mulberry font-medium">Guided Check</p>
                <h2 className="font-serif text-xl font-medium text-night-plum mt-1 [word-break:keep-all]">
                  {currentItem.question}
                </h2>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label={currentItem.question}>
                {currentItem.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isAnswer = opt.id === currentItem.correctOptionId;

                  let stateClasses =
                    'bg-mineral border-plum-line hover:border-mulberry text-ink';
                  if (!submitted && isSelected) {
                    stateClasses = 'bg-persimmon-soft border-persimmon-deep text-night-plum';
                  } else if (submitted && isAnswer) {
                    stateClasses = 'bg-moss-soft border-moss text-night-plum';
                  } else if (submitted && isSelected && !isAnswer) {
                    stateClasses = 'bg-persimmon-soft border-persimmon-deep text-night-plum';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={submitted}
                      onClick={() => setSelectedOption(opt.id)}
                      className={[
                        'w-full text-left p-4 rounded-[4px] border transition-colors cursor-pointer disabled:cursor-default',
                        'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                        stateClasses,
                      ].join(' ')}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium">{opt.label}</div>
                          {opt.sublabel ? (
                            <div className="text-xs text-ink-muted mt-0.5">{opt.sublabel}</div>
                          ) : null}
                        </div>
                        {submitted && isAnswer ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-moss-ink shrink-0">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Correct</span>
                          </span>
                        ) : null}
                        {submitted && isSelected && !isAnswer ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-persimmon-deep shrink-0">
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Not quite</span>
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: KOTO_EASE }}
                  className="p-4 rounded-[4px] bg-mineral border border-plum-line space-y-1.5"
                >
                  <p
                    className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                      isCorrect ? 'text-moss-ink' : 'text-persimmon-deep'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Verified · Clear recall</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Review Note</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {currentItem.explanation}
                  </p>
                </motion.div>
              ) : null}

              <div className="pt-2">
                {!submitted ? (
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!selectedOption}
                    onClick={handleCheckAnswer}
                  >
                    Check Understanding
                  </Button>
                ) : (
                  <Button
                    variant="mulberry"
                    size="lg"
                    fullWidth
                    iconRight={<ArrowRight className="w-4 h-4" />}
                    onClick={handleNext}
                  >
                    {safeIndex + 1 < items.length
                      ? 'Continue to Next Plate'
                      : 'Complete Session Preview'}
                  </Button>
                )}
              </div>
            </EditorialCard>
          </motion.div>
        ) : (
          /* Atmospheric Night Plum Completion Sheet */
          <motion.div
            key="completed-sheet"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.38, ease: KOTO_EASE }}
          >
            <EditorialCard
              variant="night-plum"
              padding="lg"
              className="max-w-2xl mx-auto text-center space-y-6 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brass via-persimmon to-moss"
              />
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.1, ease: KOTO_EASE }}
                className="inline-flex items-center justify-center w-12 h-12 rounded-[4px] bg-moss/25 text-brass border border-brass/40 mx-auto"
              >
                <Check className="w-5 h-5" aria-hidden="true" />
              </motion.div>
              <div>
                <p className="text-xs text-brass font-medium">Session Complete · 学習完了</p>
                <h2 className="font-serif text-3xl font-medium text-paper mt-2">
                  {modeSpec.nameEn} Recorded
                </h2>
                <p className="text-sm text-paper/82 mt-2 max-w-md mx-auto leading-relaxed">
                  Your {experienceSpec.nameEn} session in{' '}
                  <span className="text-paper font-medium">{modeSpec.nameEn}</span> has been
                  logged to your daily archive ledger.
                </p>
              </div>

              <dl className="grid grid-cols-3 border-t border-b border-dark-line py-5 divide-x divide-dark-line">
                <div>
                  <dt className="text-xs text-wisteria">Recall Accuracy</dt>
                  <dd className="font-mono text-xl font-medium tabular-nums text-paper mt-1">
                    {correctCount} / {items.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-wisteria">Cadence Added</dt>
                  <dd className="font-mono text-xl font-medium tabular-nums text-persimmon mt-1">
                    +{sessionConfig.durationMinutes} min
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-wisteria">Furigana Setting</dt>
                  <dd className="text-sm font-medium text-paper mt-2 capitalize">
                    {sessionConfig.furiganaPolicy}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button variant="seal" size="md" onClick={onReturnDashboard}>
                  Return to Dashboard
                </Button>
                <Button
                  variant="darkSecondary"
                  size="md"
                  iconLeft={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={handleRestart}
                >
                  Replay Preview
                </Button>
              </div>
            </EditorialCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
