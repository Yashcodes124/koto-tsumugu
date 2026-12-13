import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Compass,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import type {
  LearnerProgress,
  LessonDefinition,
  LessonStatus,
  RegionId,
} from '../../types/adventure';
import { GENERATED_ASSETS } from '../../data/assets';
import { CHARACTERS } from '../../data/characters';
import { LESSONS, WORLD_REGIONS } from '../../data/curriculum';
import {
  computeLessonStatuses,
  computeRegionStatus,
  getNextActiveLesson,
} from '../../utils/progression';
import { CharacterSpeechCard } from '../character/CompanionAvatar';
import { AdventureEmblem } from '../ui/IllustrationIcons';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../ui/AdventureMotion';

interface JourneyMapViewProps {
  progress: LearnerProgress;
  onStartLesson: (lesson: LessonDefinition) => void;
  onOpenKanaStudio?: () => void;
}

const STATUS_META: Record<
  LessonStatus,
  { label: string; textClass: string; buttonLabel: string }
> = {
  completed: {
    label: 'Completed',
    textClass: 'text-[#15803D]',
    buttonLabel: 'Replay Lesson',
  },
  active: {
    label: 'Active Quest',
    textClass: 'text-[#E5484D]',
    buttonLabel: 'Start Lesson',
  },
  available: {
    label: 'Available',
    textClass: 'text-[#1D4ED8]',
    buttonLabel: 'Start Lesson',
  },
  locked: {
    label: 'Locked',
    textClass: 'text-[#64748B]',
    buttonLabel: 'Locked',
  },
};

export const JourneyMapView: React.FC<JourneyMapViewProps> = ({
  progress,
  onStartLesson,
  onOpenKanaStudio,
}) => {
  const activeLesson = getNextActiveLesson(progress);
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId>(
    activeLesson.regionId
  );
  const [selectedUnit, setSelectedUnit] = useState<string>('All');

  const lessonStatuses = computeLessonStatuses(progress);
  const selectedRegion =
    WORLD_REGIONS.find((r) => r.id === selectedRegionId) ?? WORLD_REGIONS[0];
  const allRegionLessons = LESSONS.filter(
    (l) => l.regionId === selectedRegion.id
  ).sort((a, b) => a.order - b.order);

  const unitLabels = Array.from(
    new Set(
      allRegionLessons
        .map((l) => l.unitLabel)
        .filter((label): label is string => Boolean(label))
    )
  );
  const regionLessons =
    selectedUnit === 'All' || !unitLabels.includes(selectedUnit)
      ? allRegionLessons
      : allRegionLessons.filter((l) => l.unitLabel === selectedUnit);

  const handleChooseRegion = (regionId: RegionId) => {
    setSelectedRegionId(regionId);
    setSelectedUnit('All');
  };

  const guide = CHARACTERS[selectedRegion.guideCharacter];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#2563EB]">
            Japanese World Map · Foundation to JLPT N3
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
            Learning Journey
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#475569]">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
            Completed
          </span>
          <span className="flex items-center gap-1.5">
            <Play className="h-3.5 w-3.5 text-[#E5484D]" aria-hidden="true" />
            Active
          </span>
          <span className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            Locked
          </span>
        </div>
      </div>

      {/* Illustrated Interactive World Map */}
      <section
        aria-label="Illustrated Japanese Adventure World Map"
        className="overflow-hidden rounded-3xl border-2 border-[#DCE4F0] bg-white shadow-sm"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#DBEAFE]">
          <img
            src={GENERATED_ASSETS.worldMap}
            alt="Illustrated Japanese adventure map spanning Hiragana Harbor, Katakana Market, Foundation Village, N5 Sakura District, N4 Kyoto, and N3 Mountain Journey"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/45 via-transparent to-[#0F172A]/15"
            aria-hidden="true"
          />

          {/* SVG connecting adventure path */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M 16 75 Q 28 70 40 63 T 61 57 Q 55 44 49 34 T 67 29 T 85 26"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.7"
              strokeDasharray="1.8 1.4"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>

          {/* Interactive Region Landmarks */}
          {WORLD_REGIONS.map((region, idx) => {
            const regionSummary = computeRegionStatus(region.id, progress);
            const isSelected = region.id === selectedRegion.id;
            const isLocked = regionSummary.status === 'locked';
            const isCompleted = regionSummary.status === 'completed';
            const isActive = regionSummary.status === 'active';

            return (
              <motion.button
                key={region.id}
                type="button"
                onClick={() => handleChooseRegion(region.id)}
                aria-label={`Select ${region.name} (${region.track}, ${STATUS_META[regionSummary.status].label})`}
                aria-pressed={isSelected}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: isSelected ? 1.08 : 1 }}
                whileHover={{ scale: 1.1 }}
                transition={{ delay: idx * 0.04, ...SPRING_SNAPPY }}
                style={{
                  left: `${region.mapX}%`,
                  top: `${region.mapY}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span
                  className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-lg transition-colors sm:h-12 sm:w-12 ${
                    isCompleted
                      ? 'border-white bg-[#16A34A] text-white'
                      : isActive
                        ? 'border-white bg-[#E5484D] text-white'
                        : isLocked
                          ? 'border-white/80 bg-[#334155]/90 text-white/85'
                          : 'border-white bg-[#2563EB] text-white'
                  } ${isSelected ? 'ring-4 ring-white/85' : ''}`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : isLocked ? (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  )}
                </span>

                {/* Crisp floating map label */}
                <span
                  className={`mt-1.5 hidden rounded-lg px-2.5 py-1 font-display text-[11px] font-bold shadow-md whitespace-nowrap sm:block ${
                    isSelected
                      ? 'bg-[#172033] text-white'
                      : 'bg-white/95 text-[#172033]'
                  }`}
                >
                  {region.name}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Mobile/Quick Region Selector Bar directly beneath the map */}
        <div className="flex gap-2 overflow-x-auto border-t border-[#EDF2F9] bg-[#F8FAFD] px-4 py-3">
          {WORLD_REGIONS.map((region) => {
            const summary = computeRegionStatus(region.id, progress);
            const isSelected = region.id === selectedRegion.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => handleChooseRegion(region.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#172033] text-white shadow-sm'
                    : 'bg-white text-[#475569] ring-1 ring-[#DCE4F0] hover:text-[#172033]'
                }`}
              >
                <span>{region.name}</span>
                <span
                  className={`font-mono text-[11px] ${
                    isSelected ? 'text-white/75' : 'text-[#64748B]'
                  }`}
                >
                  {summary.completedCount}/{summary.totalCount}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Destination Showcase + Playable Lesson Nodes */}
      <motion.section
        key={selectedRegion.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
        className="grid gap-6 lg:grid-cols-12"
      >
        {/* Left 5 cols: Region environment card & local guide */}
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={selectedRegion.sceneImage}
                alt={`${selectedRegion.name} environment illustration`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-xs font-medium text-white/80">
                  {selectedRegion.track} · {selectedRegion.japaneseName}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-extrabold">
                  {selectedRegion.name}
                </h2>
              </div>
            </div>
            <div className="p-5">
              <p className="text-sm font-medium text-[#172033]">
                {selectedRegion.tagline}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {selectedRegion.description}
              </p>
              {onOpenKanaStudio &&
              (selectedRegion.id === 'hiragana-harbor' ||
                selectedRegion.id === 'katakana-market') ? (
                <button
                  type="button"
                  onClick={onOpenKanaStudio}
                  className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2 font-display text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Open Complete Kana Studio (46 Charts &amp; Tracing)</span>
                </button>
              ) : null}
            </div>
          </div>

          <CharacterSpeechCard
            characterId={selectedRegion.guideCharacter}
            mood="happy"
            message={guide.greetingLine}
            compact
          />
        </div>

        {/* Right 7 cols: Region lessons list */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#172033]">
                Quests in {selectedRegion.name}
              </h3>
              <span className="text-xs font-medium text-[#64748B]">
                {allRegionLessons.length} playable lessons in this destination
              </span>
            </div>

            {unitLabels.length > 1 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedUnit('All')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    selectedUnit === 'All' || !unitLabels.includes(selectedUnit)
                      ? 'bg-[#172033] text-white'
                      : 'bg-white text-[#475569] ring-1 ring-[#DCE4F0]'
                  }`}
                >
                  All ({allRegionLessons.length})
                </button>
                {unitLabels.map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setSelectedUnit(unit)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      selectedUnit === unit
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white text-[#475569] ring-1 ring-[#DCE4F0]'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-3.5">
            {regionLessons.map((lesson) => {
              const status = lessonStatuses[lesson.id];
              const meta = STATUS_META[status];
              const record = progress.completedLessons[lesson.id];
              const isLocked = status === 'locked';

              const prerequisiteNames = lesson.prerequisiteIds
                .map((id) => LESSONS.find((l) => l.id === id)?.title)
                .filter(Boolean)
                .join(' & ');

              return (
                <div
                  key={lesson.id}
                  className={`rounded-2xl border-2 bg-white p-5 transition-colors ${
                    status === 'active'
                      ? 'border-[#E5484D] shadow-sm'
                      : status === 'completed'
                        ? 'border-[#BBF7D0]'
                        : isLocked
                          ? 'border-[#E2E8F0] bg-[#F8FAFD]'
                          : 'border-[#DCE4F0]'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          status === 'completed'
                            ? 'bg-[#ECFDF3]'
                            : status === 'active'
                              ? 'bg-[#FFF1F2]'
                              : isLocked
                                ? 'bg-[#E2E8F0]/70 opacity-70'
                                : 'bg-[#EFF6FF]'
                        }`}
                      >
                        <AdventureEmblem icon={lesson.icon} className="h-7 w-7" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span className={`font-bold ${meta.textClass}`}>
                            {meta.label}
                          </span>
                          <span className="text-[#94A3B8]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#64748B]">
                            Lesson {lesson.order}
                          </span>
                          <span className="text-[#94A3B8]" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-[#64748B]">
                            +{lesson.xpReward} XP
                          </span>
                          {record ? (
                            <>
                              <span className="text-[#94A3B8]" aria-hidden="true">
                                ·
                              </span>
                              <span className="font-mono font-semibold tabular-nums text-[#15803D]">
                                Best {record.bestAccuracy}%
                              </span>
                            </>
                          ) : null}
                        </div>

                        <h4 className="mt-1 font-display text-lg font-bold text-[#172033]">
                          {lesson.title}{' '}
                          <span className="font-sans text-sm font-medium text-[#64748B]">
                            {lesson.japaneseSubtitle}
                          </span>
                        </h4>
                        <p className="mt-1 text-sm text-[#475569]">
                          {lesson.shortDescription}
                        </p>

                        {isLocked ? (
                          <p className="mt-2 text-xs font-medium text-[#64748B]">
                            {prerequisiteNames
                              ? `Complete ${prerequisiteNames} to unlock this ${lesson.track} quest.`
                              : 'Complete earlier quests to unlock.'}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isLocked ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#EDF2F9] px-4 py-2.5 text-xs font-bold text-[#64748B] whitespace-nowrap cursor-not-allowed"
                        >
                          <Lock className="h-4 w-4" aria-hidden="true" />
                          <span>Locked</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onStartLesson(lesson)}
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                            status === 'active'
                              ? 'btn-tactile-torii'
                              : status === 'completed'
                                ? 'btn-tactile-matcha'
                                : 'btn-tactile-indigo'
                          }`}
                        >
                          {status === 'completed' ? (
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                          )}
                          <span>{meta.buttonLabel}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>
    </div>
  );
};
