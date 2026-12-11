import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, AlertCircle, RotateCcw, Grid2x2 } from 'lucide-react';
import type {
  CuratedLesson,
  FuriganaPolicy,
  LearningModeId,
  SessionConfig,
} from '../../types/koto';
import { LEARNING_MODES, LESSON_PREVIEW_ITEMS } from '../../data/kotoData';
import { calculateCompletionPercent } from '../../utils/studyLogic';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { LinearProgress } from '../ui/ProgressIndicators';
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
      {/* Top Context Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-hairline">
        <div>
          <button
            type="button"
            onClick={onReturnDashboard}
            className="inline-flex items-center gap-1.5 text-xs text-ash hover:text-sumi mb-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-aizome"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-sumi">
              {modeSpec.nameEn}
            </h1>
            <span className="font-serif text-base text-ash">{modeSpec.nameJp}</span>
          </div>
          <p className="text-xs text-ash mt-1">
            {activeLesson.volume} · Lesson {activeLesson.number}: {activeLesson.titleEn} ·{' '}
            <span className="font-mono tabular-nums">{sessionConfig.durationMinutes} min</span>{' '}
            session
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Preview learning mode"
          className="inline-flex items-center p-1 bg-mist rounded-[4px] border border-hairline self-start md:self-auto"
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
                    ? 'bg-paper text-sumi shadow-[0_1px_2px_rgba(20,22,21,0.06)]'
                    : 'text-graphite hover:text-sumi',
                ].join(' ')}
              >
                {m.index}. {m.nameEn.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Session Progress & Furigana Policy Bar */}
      <div className="bg-paper border border-hairline rounded-[6px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 sm:max-w-md">
          <LinearProgress
            value={progressValue}
            label={`Interactive Lesson Preview · Step ${completed ? items.length : safeIndex + 1} of ${items.length}`}
            metaText={`${progressValue}%`}
            tone={completed ? 'tokiwa' : 'aizome'}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Furigana display policy">
          <span className="text-xs text-ash mr-1.5">Furigana:</span>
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
                    ? 'bg-sumi text-white border-sumi'
                    : 'bg-washi text-graphite border-hairline hover:text-sumi',
                ].join(' ')}
              >
                {fm.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Study Stage */}
      {!completed ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Stage: Japanese Material Canvas (7 cols) */}
          <EditorialCard variant="paper" padding="lg" className="lg:col-span-7 space-y-6">
            <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-hairline">
              <span className="text-xs text-ash">{currentItem.kicker}</span>
              <span className="font-mono text-xs tabular-nums text-ash">
                0{safeIndex + 1} / 0{items.length}
              </span>
            </div>

            {/* Mode-specific visual focal piece */}
            {currentItem.kanjiFocus ? (
              <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={[
                      'w-36 h-36 rounded-[4px] border border-hairline-strong bg-washi flex items-center justify-center',
                      showGrid ? 'kanji-grid-bg' : '',
                    ].join(' ')}
                  >
                    <span className="font-serif text-[88px] leading-none text-sumi">
                      {currentItem.kanjiFocus.character}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGrid((g) => !g)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-graphite hover:text-sumi py-1 px-2 rounded-[4px] hover:bg-mist cursor-pointer"
                  >
                    <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
                  </button>
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <p className="font-serif text-3xl text-sumi">
                    <FuriganaText
                      segments={currentItem.promptSegments}
                      policy={sessionConfig.furiganaPolicy}
                    />
                  </p>
                  <p className="text-sm text-graphite">{currentItem.translation}</p>
                  <p className="text-xs text-ash font-mono tabular-nums pt-1">
                    {currentItem.kanjiFocus.strokes} strokes · {currentItem.kanjiFocus.radicalSummary}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 sm:p-8 bg-washi rounded-[4px] border border-hairline">
                <p className="font-serif text-2xl sm:text-[28px] text-sumi">
                  <FuriganaText
                    segments={currentItem.promptSegments}
                    policy={sessionConfig.furiganaPolicy}
                  />
                </p>
                <p className="text-sm text-graphite mt-4 pt-4 border-t border-hairline">
                  {currentItem.translation}
                </p>
              </div>
            )}

            {/* Pitch Contour Diagram if Cadence mode */}
            {currentItem.pitchWord ? (
              <div className="p-5 bg-washi rounded-[4px] border border-hairline">
                <PitchAccentLine word={currentItem.pitchWord} />
              </div>
            ) : null}

            {/* Editorial Margin Note */}
            <div className="pt-4 border-t border-hairline">
              <p className="text-xs text-ash mb-1">Editorial Note</p>
              <p className="text-sm text-graphite leading-relaxed">{currentItem.note}</p>
            </div>
          </EditorialCard>

          {/* Right Deck: Comprehension Check & Actions (5 cols) */}
          <EditorialCard variant="paper" padding="lg" className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-ash">Guided Check</p>
              <h2 className="font-serif text-xl font-medium text-sumi mt-1 [word-break:keep-all]">
                {currentItem.question}
              </h2>
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label={currentItem.question}>
              {currentItem.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isAnswer = opt.id === currentItem.correctOptionId;

                let stateClasses = 'bg-washi border-hairline hover:border-hairline-strong text-sumi';
                if (!submitted && isSelected) {
                  stateClasses = 'bg-aizome-soft border-aizome text-sumi';
                } else if (submitted && isAnswer) {
                  stateClasses = 'bg-tokiwa-soft border-tokiwa text-sumi';
                } else if (submitted && isSelected && !isAnswer) {
                  stateClasses = 'bg-shu-soft border-shu text-sumi';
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
                      'focus-visible:outline-2 focus-visible:outline-aizome',
                      stateClasses,
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">{opt.label}</div>
                        {opt.sublabel ? (
                          <div className="text-xs text-ash mt-0.5">{opt.sublabel}</div>
                        ) : null}
                      </div>
                      {submitted && isAnswer ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-tokiwa shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Correct</span>
                        </span>
                      ) : null}
                      {submitted && isSelected && !isAnswer ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-shu shrink-0">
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
              <div className="p-4 rounded-[4px] bg-washi border border-hairline space-y-1.5">
                <p
                  className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                    isCorrect ? 'text-tokiwa' : 'text-shu'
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
                <p className="text-xs text-graphite leading-relaxed">{currentItem.explanation}</p>
              </div>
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
                  variant="primary"
                  size="lg"
                  fullWidth
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  onClick={handleNext}
                >
                  {safeIndex + 1 < items.length ? 'Continue to Next Plate' : 'Complete Session Preview'}
                </Button>
              )}
            </div>
          </EditorialCard>
        </div>
      ) : (
        /* Completion Summary Sheet */
        <EditorialCard variant="paper" padding="lg" className="max-w-2xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[4px] bg-tokiwa-soft text-tokiwa border border-tokiwa/25 mx-auto">
            <Check className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-tokiwa font-medium">Session Complete · 学習完了</p>
            <h2 className="font-serif text-3xl font-medium text-sumi mt-2">
              {modeSpec.nameEn} Recorded
            </h2>
            <p className="text-sm text-graphite mt-2 max-w-md mx-auto leading-relaxed">
              Your Phase 1 preview in <span className="text-sumi font-medium">{modeSpec.nameEn}</span>{' '}
              has been logged to your daily archive ledger.
            </p>
          </div>

          <dl className="grid grid-cols-3 border-t border-b border-hairline py-5 divide-x divide-hairline">
            <div>
              <dt className="text-xs text-ash">Recall Accuracy</dt>
              <dd className="font-mono text-xl font-medium tabular-nums text-sumi mt-1">
                {correctCount} / {items.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ash">Cadence Added</dt>
              <dd className="font-mono text-xl font-medium tabular-nums text-sumi mt-1">
                +{sessionConfig.durationMinutes} min
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ash">Furigana Setting</dt>
              <dd className="text-sm font-medium text-sumi mt-2 capitalize">
                {sessionConfig.furiganaPolicy}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="md" onClick={onReturnDashboard}>
              Return to Dashboard
            </Button>
            <Button
              variant="secondary"
              size="md"
              iconLeft={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleRestart}
            >
              Replay Preview
            </Button>
          </div>
        </EditorialCard>
      )}
    </div>
  );
}
