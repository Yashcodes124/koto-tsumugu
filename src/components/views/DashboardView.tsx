import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { CuratedLesson, LearningModeId, WeeklyCadenceDay } from '../../types/koto';
import { KANJI_OF_THE_DAY, KOTO_IMAGES, LEARNING_MODES } from '../../data/kotoData';
import {
  calculateCompletionPercent,
  filterLessonsByMode,
  summarizeArchiveProgress,
} from '../../utils/studyLogic';
import { Button } from '../ui/Button';
import { EditorialCard, EditorialImage } from '../ui/EditorialCard';
import { LinearProgress, VolumeSpineProgress } from '../ui/ProgressIndicators';
import { KanjiSpecimenCard } from '../lesson/KanjiSpecimenCard';
import { LessonRowCard } from '../lesson/LessonRowCard';

export interface DashboardViewProps {
  lessons: CuratedLesson[];
  dailyMinutes: number;
  dailyGoalMinutes: number;
  weeklyCadence: WeeklyCadenceDay[];
  onOpenLesson: (lesson: CuratedLesson) => void;
  onSelectMode: (mode: LearningModeId) => void;
  onNavigateModes: () => void;
}

const FILTER_TABS: { id: LearningModeId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Units' },
  { id: 'script', label: 'Script' },
  { id: 'reading', label: 'Reading' },
  { id: 'cadence', label: 'Cadence' },
];

export function DashboardView({
  lessons,
  dailyMinutes,
  dailyGoalMinutes,
  weeklyCadence,
  onOpenLesson,
  onSelectMode,
  onNavigateModes,
}: DashboardViewProps) {
  const [modeFilter, setModeFilter] = useState<LearningModeId | 'all'>('all');

  const activeLesson =
    lessons.find((l) => l.status === 'in_progress') ?? lessons[0];
  const archive = summarizeArchiveProgress(lessons);
  const dailyPercent = calculateCompletionPercent(dailyMinutes, dailyGoalMinutes);
  const filteredLessons = filterLessonsByMode(lessons, modeFilter);

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Section 1: Editorial Hero Split (Dominant Focal Anchor) */}
      <section aria-labelledby="dashboard-hero-heading" className="pt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between bg-paper border border-hairline rounded-[6px] p-6 sm:p-8 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ash">
                <span className="font-mono text-sumi font-medium">{activeLesson.volume}</span>
                <span aria-hidden="true">·</span>
                <span>Lesson {activeLesson.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.level}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeLesson.durationMinutes} min</span>
              </div>

              <h1
                id="dashboard-hero-heading"
                className="font-serif text-[2rem] sm:text-[2.5rem] lg:text-[2.75rem] leading-[1.18] tracking-[-0.015em] text-sumi font-medium mt-4"
              >
                {activeLesson.titleEn}
              </h1>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-2.5">
                <span className="font-serif text-lg sm:text-xl text-graphite">
                  {activeLesson.titleJp}
                </span>
                <span className="text-xs font-sans text-ash">
                  {activeLesson.titleReading}
                </span>
              </div>

              <p className="text-sm sm:text-base text-graphite leading-relaxed mt-5 max-w-xl">
                {activeLesson.summary} Take a calm, unhurried pace—focus on how tone and silence
                frame meaning before memorizing isolated rules.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-hairline space-y-5">
              <LinearProgress
                value={activeLesson.progress}
                label="Current Lesson Progress"
                metaText={`${activeLesson.progress}% complete`}
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onOpenLesson(activeLesson)}
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  className="w-full sm:w-auto"
                >
                  Resume Lesson {activeLesson.number}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={onNavigateModes}
                  className="w-full sm:w-auto"
                >
                  Explore Study Modes
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <EditorialImage
              src={KOTO_IMAGES.heroStudy}
              alt="Minimalist Japanese hinoki wooden study table by a shoji screen with linen notebook and indigo ceramic teacup"
              caption="Plate 01 — Quiet workspace for Volume I foundations."
              aspectClass="aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[340px]"
              className="h-full"
              fallbackGlyph="言"
              fallbackTitle="KOTO Study Desk"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Full-Width 4-Column Study Archive Strip */}
      <section aria-label="Study metrics summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-hairline divide-y lg:divide-y-0 sm:divide-x divide-hairline bg-paper rounded-[6px] border-x">
          <div className="p-5 sm:p-6">
            <p className="text-xs text-ash">Daily Cadence</p>
            <p className="font-mono text-2xl font-medium tabular-nums text-sumi mt-1.5">
              {dailyMinutes}
              <span className="text-sm text-ash font-normal"> / {dailyGoalMinutes} min</span>
            </p>
            <p className="text-xs text-graphite mt-1 tabular-nums">{dailyPercent}% of today’s quiet target</p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs text-ash">Volume I Archive</p>
            <p className="font-mono text-2xl font-medium tabular-nums text-sumi mt-1.5">
              {archive.averageProgress}%
            </p>
            <p className="text-xs text-graphite mt-1 tabular-nums">
              {archive.completedCount} of {archive.totalCount} foundation lessons
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs text-ash">Character Retention</p>
            <p className="font-mono text-2xl font-medium tabular-nums text-sumi mt-1.5">
              94.2%
            </p>
            <p className="text-xs text-graphite mt-1">42 Kanji reviewed over 14 days</p>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs text-ash">Active Register</p>
            <p className="font-serif text-2xl font-medium text-sumi mt-1.5">
              丁寧語
            </p>
            <p className="text-xs text-graphite mt-1">Polite conversational standard</p>
          </div>
        </div>
      </section>

      {/* Section 3: Asymmetric Editorial Workspace (Main 8 cols + Margin Rail 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Editorial Column */}
        <div className="lg:col-span-8 space-y-12">
          {/* Quick Learning Mode Triptych */}
          <section aria-labelledby="dashboard-modes-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-hairline">
              <div>
                <h2
                  id="dashboard-modes-heading"
                  className="font-serif text-2xl font-medium text-sumi"
                >
                  Three Ways to Practice
                </h2>
                <p className="text-sm text-graphite mt-1">
                  Enter a dedicated study room tuned for script, editorial reading, or spoken pitch.
                </p>
              </div>
              <button
                type="button"
                onClick={onNavigateModes}
                className="text-xs font-medium text-aizome hover:text-aizome-hover underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Compare all modes →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6">
              {LEARNING_MODES.map((mode) => (
                <article
                  key={mode.id}
                  className="bg-paper border border-hairline rounded-[6px] p-5 flex flex-col justify-between hover:border-hairline-strong transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 text-xs text-ash">
                      <span className="font-mono tabular-nums text-sumi">{mode.index}.</span>
                      <span className="font-serif">{mode.nameJp}</span>
                    </div>
                    <h3 className="font-serif text-lg font-medium text-sumi mt-3">
                      {mode.nameEn}
                    </h3>
                    <p className="text-xs text-graphite leading-relaxed mt-2">
                      {mode.subtitle}. {mode.cadenceLabel}.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-hairline">
                    <button
                      type="button"
                      onClick={() => onSelectMode(mode.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-aizome hover:text-aizome-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-aizome whitespace-nowrap"
                    >
                      <span>Select mode</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Curated Phase-1 Lesson Sequence */}
          <section aria-labelledby="dashboard-sequence-heading">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-hairline">
              <div>
                <h2
                  id="dashboard-sequence-heading"
                  className="font-serif text-2xl font-medium text-sumi"
                >
                  Volume I · Foundation Sequence
                </h2>
                <p className="text-sm text-graphite mt-1">
                  Representative Phase 1 lesson units demonstrating hierarchy and progress tracking.
                </p>
              </div>

              {/* Interactive segmented filter control */}
              <div
                role="tablist"
                aria-label="Filter lessons by learning mode"
                className="inline-flex items-center p-1 bg-mist rounded-[4px] border border-hairline self-start sm:self-auto"
              >
                {FILTER_TABS.map((tab) => {
                  const active = modeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setModeFilter(tab.id)}
                      className={[
                        'px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-aizome',
                        active
                          ? 'bg-paper text-sumi shadow-[0_1px_2px_rgba(20,22,21,0.06)]'
                          : 'text-graphite hover:text-sumi',
                      ].join(' ')}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-paper border border-hairline rounded-[6px] px-5 sm:px-6 mt-5">
              {filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => (
                  <LessonRowCard
                    key={lesson.id}
                    lesson={lesson}
                    onOpen={onOpenLesson}
                  />
                ))
              ) : (
                <div className="py-10 text-center text-sm text-ash">
                  No lessons in this mode yet.
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Editorial Margin Rail */}
        <aside className="lg:col-span-4 space-y-8" aria-label="Study companion ledger">
          <KanjiSpecimenCard
            specimen={KANJI_OF_THE_DAY}
            onPractice={() => onSelectMode('script')}
          />

          <EditorialCard variant="paper" padding="lg">
            <div className="pb-4 border-b border-hairline">
              <p className="text-xs text-ash">Progress Ledger</p>
              <h3 className="font-serif text-lg font-medium text-sumi mt-0.5">
                Archive Shelf & Weekly Rhythm
              </h3>
            </div>

            <div className="mt-5">
              <VolumeSpineProgress
                lessons={lessons}
                onSelectLesson={onOpenLesson}
              />
            </div>

            <div className="mt-7 pt-6 border-t border-hairline">
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-xs font-medium text-graphite">7-Day Study Cadence</span>
                <span className="font-mono text-xs tabular-nums text-ash">
                  Target {dailyGoalMinutes}m/day
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-24">
                {weeklyCadence.map((day, idx) => {
                  const pct = Math.min(100, Math.round((day.minutes / Math.max(day.target, 1)) * 100));
                  const isToday = idx === 5;
                  return (
                    <div key={day.day} className="flex flex-col items-center h-full justify-end">
                      <div className="w-full flex-1 flex items-end justify-center pb-1.5">
                        <div
                          className={[
                            'w-full max-w-[20px] rounded-t-[2px] transition-all',
                            day.minutes >= day.target
                              ? 'bg-tokiwa'
                              : day.minutes > 0
                                ? isToday
                                  ? 'bg-aizome'
                                  : 'bg-aizome/55'
                                : 'bg-hairline',
                          ].join(' ')}
                          style={{ height: `${Math.max(pct, 8)}%` }}
                          title={`${day.day}: ${day.minutes} min`}
                        />
                      </div>
                      <span className="text-[11px] font-serif text-sumi">{day.dayJp}</span>
                      <span className="font-mono text-[10px] tabular-nums text-ash">
                        {day.minutes}m
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </EditorialCard>
        </aside>
      </div>
    </div>
  );
}
