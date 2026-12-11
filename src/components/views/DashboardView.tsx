import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import type {
  CuratedLesson,
  LearningExperienceId,
  LearningModeId,
  WeeklyCadenceDay,
} from '../../types/koto';
import {
  KANJI_OF_THE_DAY,
  KOTO_IMAGES,
  LEARNING_EXPERIENCES,
  LEARNING_MODES,
} from '../../data/kotoData';
import {
  calculateCompletionPercent,
  filterLessonsByMode,
  summarizeArchiveProgress,
} from '../../utils/studyLogic';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { LinearProgress, VolumeSpineProgress } from '../ui/ProgressIndicators';
import {
  KOTO_EASE,
  StaggerGroup,
  StaggerItem,
  WashiAtmosphereLayer,
} from '../ui/MotionPrimitives';
import { KanjiSpecimenCard } from '../lesson/KanjiSpecimenCard';
import { LessonRowCard } from '../lesson/LessonRowCard';

export interface DashboardViewProps {
  lessons: CuratedLesson[];
  dailyMinutes: number;
  dailyGoalMinutes: number;
  weeklyCadence: WeeklyCadenceDay[];
  activeExperience: LearningExperienceId;
  onSelectExperience: (experience: LearningExperienceId) => void;
  onOpenLesson: (lesson: CuratedLesson) => void;
  onSelectMode: (mode: LearningModeId) => void;
  onNavigateModes: () => void;
}

const FILTER_TABS: { id: LearningModeId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Units' },
  { id: 'script', label: 'Script' },
  { id: 'reading', label: 'Reading' },
  { id: 'cadence', label: 'Speaking' },
];

export function DashboardView({
  lessons,
  dailyMinutes,
  dailyGoalMinutes,
  weeklyCadence,
  activeExperience,
  onSelectExperience,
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
  const currentExperienceSpec =
    LEARNING_EXPERIENCES.find((e) => e.id === activeExperience) ?? LEARNING_EXPERIENCES[0];

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Band 1: Cinematic Rainy Kyoto Hero + Overlapping Archive Ledger */}
      <section aria-labelledby="dashboard-hero-heading">
        <div className="relative overflow-hidden rounded-[8px] bg-night-plum border border-dark-line min-h-[450px] lg:min-h-[500px] flex items-center">
          {/* Full-bleed Kyoto evening background with subtle settling scale */}
          <motion.img
            src={KOTO_IMAGES.heroStudy}
            alt="Rainy Kyoto evening Japanese study room with warm glowing shoji paper lantern, dark cedar desk, and misty moss courtyard"
            referrerPolicy="no-referrer"
            initial={{ scale: 1.05, opacity: 0.75 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: KOTO_EASE }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />

          {/* Measured Night Plum scrim: full-width protective veil on mobile, directional reveal on desktop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#281F30]/92 via-[#281F30]/80 to-[#281F30]/92 lg:bg-gradient-to-r lg:from-[#281F30]/96 lg:via-[#281F30]/82 lg:to-[#281F30]/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#281F30]/90 via-transparent to-[#281F30]/35"
          />
          {/* Subtle Aged Brass hairline frame inset */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[4px] border border-brass/20"
          />

          <div className="relative z-10 w-full px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14 pb-14 lg:pb-16">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-brass">
                <span className="font-mono font-medium">{activeLesson.volume}</span>
                <span aria-hidden="true">·</span>
                <span>Lesson {activeLesson.number}</span>
                <span aria-hidden="true">·</span>
                <span>{currentExperienceSpec.nameEn}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-wisteria">
                  {activeLesson.level} · {activeLesson.durationMinutes} min
                </span>
              </div>

              <h1
                id="dashboard-hero-heading"
                className="font-serif text-[2rem] sm:text-[2.65rem] lg:text-[3rem] leading-[1.14] tracking-[-0.015em] text-paper font-medium mt-4"
              >
                {activeLesson.titleEn}
              </h1>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-3">
                <span className="font-serif text-lg sm:text-xl text-paper/90">
                  {activeLesson.titleJp}
                </span>
                <span className="text-xs font-sans text-wisteria">
                  {activeLesson.titleReading}
                </span>
              </div>

              <p className="text-sm sm:text-base text-paper/82 leading-relaxed mt-5">
                {activeLesson.summary} Settle into an unhurried evening rhythm—notice how
                tone, pause, and context shape meaning.
              </p>

              <div className="mt-7 max-w-md">
                <LinearProgress
                  value={activeLesson.progress}
                  label="Current Lesson Progress"
                  metaText={`${activeLesson.progress}% complete`}
                  tone="persimmon"
                  dark
                />
              </div>

              <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <Button
                  variant="seal"
                  size="lg"
                  onClick={() => onOpenLesson(activeLesson)}
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  className="w-full sm:w-auto"
                >
                  Resume Lesson {activeLesson.number}
                </Button>
                <Button
                  variant="darkSecondary"
                  size="lg"
                  onClick={onNavigateModes}
                  className="w-full sm:w-auto"
                >
                  Explore Study Modes
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping Soft Paper Archive KPI Strip */}
        <div
          aria-label="Study metrics summary"
          className="relative z-10 -mt-7 sm:-mt-8 mx-2 sm:mx-6 lg:mx-8 bg-paper rounded-[6px] border border-plum-line shadow-[0_10px_28px_-14px_rgba(40,31,48,0.28)] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-mulberry via-persimmon to-brass"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-plum-line">
            <div className="p-4 sm:p-5">
              <p className="text-xs text-ink-muted">Daily Cadence</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-night-plum mt-1">
                {dailyMinutes}
                <span className="text-sm text-ink-muted font-normal"> / {dailyGoalMinutes} min</span>
              </p>
              <p className="text-xs text-ink-secondary mt-1 tabular-nums">
                {dailyPercent}% of today’s quiet target
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-ink-muted">Volume I Archive</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-night-plum mt-1">
                {archive.averageProgress}%
              </p>
              <p className="text-xs text-ink-secondary mt-1 tabular-nums">
                {archive.completedCount} of {archive.totalCount} foundation lessons
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-ink-muted">Character Retention</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-moss-ink mt-1">
                94.2%
              </p>
              <p className="text-xs text-ink-secondary mt-1">42 Kanji reviewed over 14 days</p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-ink-muted">Active Register</p>
              <p className="font-serif text-2xl font-medium text-mulberry mt-1">丁寧語</p>
              <p className="text-xs text-ink-secondary mt-1">Polite conversational standard</p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Three Learning Experiences (Explore · Focus · Academy) with Washi-Ink Texture */}
      <section
        aria-labelledby="dashboard-experiences-heading"
        className="relative rounded-[8px] border border-plum-line bg-paper/70 p-6 sm:p-8 overflow-hidden"
      >
        <WashiAtmosphereLayer opacityClass="opacity-[0.34]" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-plum-line">
            <div>
              <p className="text-xs text-mulberry font-medium">
                Three Learning Experiences · 学びの姿勢
              </p>
              <h2
                id="dashboard-experiences-heading"
                className="font-serif text-2xl sm:text-[28px] font-medium text-night-plum mt-1"
              >
                Choose How You Enter Study Today
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-ink-secondary max-w-md">
              Pair any learning experience—curious Explore, streamlined Focus, or structured
              Academy—with our three skill studios below.
            </p>
          </div>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
            {LEARNING_EXPERIENCES.map((exp) => {
              const isSelected = exp.id === activeExperience;
              const isDarkMulberry = exp.tone === 'mulberry';

              return (
                <StaggerItem key={exp.id}>
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18, ease: KOTO_EASE }}
                    onClick={() => onSelectExperience(exp.id)}
                    aria-pressed={isSelected}
                    className={[
                      'w-full h-full text-left rounded-[6px] p-6 border transition-colors flex flex-col justify-between cursor-pointer',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon-deep',
                      isDarkMulberry
                        ? isSelected
                          ? 'bg-mulberry text-paper border-brass ring-1 ring-brass/45'
                          : 'bg-mulberry/92 text-paper border-dark-line hover:border-brass/60'
                        : isSelected
                          ? exp.tone === 'moss'
                            ? 'bg-paper text-ink border-moss ring-1 ring-moss/35'
                            : 'bg-paper text-ink border-persimmon ring-1 ring-persimmon/35'
                          : 'bg-paper/95 text-ink border-plum-line hover:border-plum-line-strong',
                    ].join(' ')}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-mono ${
                            isDarkMulberry
                              ? 'text-brass'
                              : exp.tone === 'moss'
                                ? 'text-moss-ink'
                                : 'text-persimmon-deep'
                          }`}
                        >
                          {exp.index}. {exp.nameJp}
                        </span>
                        {isSelected ? (
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              isDarkMulberry
                                ? 'text-brass'
                                : exp.tone === 'moss'
                                  ? 'text-moss-ink'
                                  : 'text-persimmon-deep'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className={isDarkMulberry ? 'text-wisteria' : 'text-ink-muted'}>
                            Select
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-serif text-2xl font-medium mt-3 ${
                          isDarkMulberry ? 'text-paper' : 'text-night-plum'
                        }`}
                      >
                        {exp.nameEn}
                      </h3>

                      <p
                        className={`text-xs font-medium mt-1 ${
                          isDarkMulberry ? 'text-wisteria' : 'text-ink-secondary'
                        }`}
                      >
                        {exp.tagline}
                      </p>

                      <p
                        className={`text-xs leading-relaxed mt-3 ${
                          isDarkMulberry ? 'text-paper/82' : 'text-ink-secondary'
                        }`}
                      >
                        {exp.description}
                      </p>
                    </div>

                    <div
                      className={`mt-5 pt-3.5 border-t text-[11px] font-mono ${
                        isDarkMulberry
                          ? 'border-brass/25 text-brass'
                          : 'border-plum-line text-ink-muted'
                      }`}
                    >
                      {exp.rhythmNote}
                    </div>
                  </motion.button>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* Band 3: Asymmetric Study Workspace (8 cols Studios & Lessons / 4 cols Night Plum Margin Rail) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Skill Studios Visual Trio (Integrated Photography & Layered Scrims) */}
          <section aria-labelledby="dashboard-studios-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-plum-line">
              <div>
                <h2
                  id="dashboard-studios-heading"
                  className="font-serif text-2xl font-medium text-night-plum"
                >
                  Three Skill Studios
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  Dedicated environments for script, literary reading, and Tokyo pitch cadence.
                </p>
              </div>
              <button
                type="button"
                onClick={onNavigateModes}
                className="text-xs font-medium text-persimmon-deep hover:text-persimmon-hover underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Configure studios →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6">
              {LEARNING_MODES.map((mode) => (
                <motion.button
                  key={mode.id}
                  type="button"
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.22, ease: KOTO_EASE }}
                  onClick={() => onSelectMode(mode.id)}
                  className="group relative overflow-hidden rounded-[6px] border border-dark-line bg-night-plum text-left min-h-[250px] flex flex-col justify-end p-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon-deep"
                >
                  <img
                    src={mode.imageUrl}
                    alt={mode.imageAlt}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#281F30]/96 via-[#281F30]/62 to-[#281F30]/18"
                  />

                  <div className="relative z-10">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-mono text-brass tabular-nums">{mode.index}.</span>
                      <span className="font-serif text-wisteria">{mode.nameJp}</span>
                    </div>
                    <h3 className="font-serif text-xl font-medium text-paper mt-1.5">
                      {mode.nameEn}
                    </h3>
                    <p className="text-xs text-paper/80 mt-1.5 leading-relaxed">
                      {mode.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-persimmon group-hover:text-brass mt-3.5 transition-colors">
                      <span>Enter studio</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>

          {/* Volume I · Foundation Sequence */}
          <section aria-labelledby="dashboard-sequence-heading">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-plum-line">
              <div>
                <h2
                  id="dashboard-sequence-heading"
                  className="font-serif text-2xl font-medium text-night-plum"
                >
                  Volume I · Foundation Sequence
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  Representative Phase 1 lesson units across all three studios.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter lessons by learning mode"
                className="inline-flex items-center p-1 bg-paper-tint rounded-[4px] border border-plum-line self-start sm:self-auto"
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
                        'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                        active
                          ? 'bg-paper text-night-plum shadow-[0_1px_2px_rgba(40,31,48,0.08)]'
                          : 'text-ink-secondary hover:text-night-plum',
                      ].join(' ')}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-paper border border-plum-line rounded-[6px] px-5 sm:px-6 mt-5">
              {filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => (
                  <LessonRowCard
                    key={lesson.id}
                    lesson={lesson}
                    onOpen={onOpenLesson}
                  />
                ))
              ) : (
                <div className="py-10 text-center text-sm text-ink-muted">
                  No lessons in this studio yet.
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Companion Margin Rail */}
        <aside className="lg:col-span-4 space-y-8" aria-label="Study companion ledger">
          <KanjiSpecimenCard
            specimen={KANJI_OF_THE_DAY}
            onPractice={() => onSelectMode('script')}
          />

          <EditorialCard variant="paper" padding="lg">
            <div className="pb-4 border-b border-plum-line">
              <p className="text-xs text-mulberry font-medium">Progress Ledger</p>
              <h3 className="font-serif text-lg font-medium text-night-plum mt-0.5">
                Archive Shelf & Weekly Rhythm
              </h3>
            </div>

            <div className="mt-5">
              <VolumeSpineProgress lessons={lessons} onSelectLesson={onOpenLesson} />
            </div>

            <div className="mt-7 pt-6 border-t border-plum-line">
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-xs font-medium text-ink-secondary">7-Day Study Cadence</span>
                <span className="font-mono text-xs tabular-nums text-ink-muted">
                  Target {dailyGoalMinutes}m/day
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-24">
                {weeklyCadence.map((day, idx) => {
                  const pct = Math.min(
                    100,
                    Math.round((day.minutes / Math.max(day.target, 1)) * 100)
                  );
                  const isToday = idx === 5;
                  return (
                    <div key={day.day} className="flex flex-col items-center h-full justify-end">
                      <div className="w-full flex-1 flex items-end justify-center pb-1.5">
                        <motion.div
                          initial={false}
                          animate={{ height: `${Math.max(pct, 8)}%` }}
                          transition={{ duration: 0.45, ease: KOTO_EASE }}
                          className={[
                            'w-full max-w-[20px] rounded-t-[2px]',
                            day.minutes >= day.target
                              ? 'bg-moss'
                              : day.minutes > 0
                                ? isToday
                                  ? 'bg-persimmon'
                                  : 'bg-mulberry/70'
                                : 'bg-plum-line',
                          ].join(' ')}
                          title={`${day.day}: ${day.minutes} min`}
                        />
                      </div>
                      <span className="text-[11px] font-serif text-ink">{day.dayJp}</span>
                      <span className="font-mono text-[10px] tabular-nums text-ink-muted">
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
