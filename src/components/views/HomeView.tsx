import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  Flame,
  Languages,
  Library,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type {
  AppTab,
  LearnerProgress,
  LessonDefinition,
} from '../../types/adventure';
import { CHARACTERS } from '../../data/characters';
import { LESSONS, WORLD_REGIONS } from '../../data/curriculum';
import { ALL_KANJI } from '../../data/kanji';
import {
  computeLearnerRank,
  computeTrackProgress,
  getNextActiveLesson,
  getRegionForLesson,
} from '../../utils/progression';
import { CompanionAvatar } from '../character/CompanionAvatar';
import {
  AnimatedProgressBar,
  EASE_OUT_EXPO,
  FloatingPetals,
} from '../ui/AdventureMotion';
import { AdventureEmblem } from '../ui/IllustrationIcons';

interface HomeViewProps {
  progress: LearnerProgress;
  dueReviewCount: number;
  onStartLesson: (lesson: LessonDefinition) => void;
  onNavigate: (tab: AppTab) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  dueReviewCount,
  onStartLesson,
  onNavigate,
}) => {
  const activeLesson = getNextActiveLesson(progress);
  const activeRegion = getRegionForLesson(activeLesson.id);
  const rank = computeLearnerRank(progress.xp);
  const completedCount = Object.keys(progress.completedLessons).length;
  const playableTotal = LESSONS.filter((l) => l.isPlayable).length;
  const dailyReached = progress.dailyXp >= progress.dailyGoalXp;
  const tracks = computeTrackProgress(progress);

  const companionMood = dailyReached
    ? 'celebrating'
    : completedCount > 0
      ? 'happy'
      : 'happy';

  const companionGreeting =
    completedCount === 0
      ? CHARACTERS.mochi.greetingLine
      : dailyReached
        ? `Yatta! You hit today’s ${progress.dailyGoalXp} XP goal! Want to explore ${activeRegion.name} together next?`
        : `Welcome back! You have completed ${completedCount} of ${playableTotal} Foundation-to-N3 lessons. Ready for ${activeLesson.title}?`;

  return (
    <div className="space-y-8">
      {/* Hero Adventure Stage: Companion + Continue Learning Primary CTA */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-sm">
        <FloatingPetals count={4} />
        <div className="grid items-stretch lg:grid-cols-12">
          {/* Left 7 cols: Companion greeting & main quest action */}
          <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#64748B]">
                <span className="font-semibold text-[#E5484D]">
                  {activeRegion.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeRegion.japaneseName}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.track} Track</span>
              </div>

              <div className="mt-4 flex items-center gap-4 sm:gap-5">
                <CompanionAvatar
                  characterId="mochi"
                  mood={companionMood}
                  size="xl"
                  className="!h-20 !w-20 sm:!h-32 sm:!w-32"
                />
                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
                    {completedCount === 0
                      ? 'Meet Mochi, your guide across Japan'
                      : `Next Stop: ${activeLesson.title}`}
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569] sm:mt-2 sm:text-[15px]">
                    {companionGreeting}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EDF2F9] pt-5">
              <button
                type="button"
                onClick={() => onStartLesson(activeLesson)}
                className="btn-tactile-torii inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5484D]"
              >
                <span>
                  {completedCount === 0
                    ? `Start Lesson 1: ${activeLesson.title}`
                    : `Continue: ${activeLesson.title}`}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('journey')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-3 font-display text-sm font-semibold text-[#172033] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Open Japan Map</span>
              </button>
            </div>
          </div>

          {/* Right 5 cols: Illustrated active region backdrop */}
          <div className="relative min-h-[220px] lg:col-span-5 lg:min-h-full">
            <img
              src={activeRegion.sceneImage}
              alt={`${activeRegion.name} illustrated scenery`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/92 via-[#0F172A]/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs font-medium text-white/90">
                Active Quest · {activeLesson.estimatedMinutes} min · +{activeLesson.xpReward} XP
              </p>
              <p className="mt-1 font-display text-xl font-bold leading-snug">
                {activeLesson.title}{' '}
                <span className="font-sans text-sm font-medium text-white/90">
                  {activeLesson.japaneseSubtitle}
                </span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/90">
                {activeLesson.shortDescription}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Learner Metrics Row (Daily Goal, Streak, Total XP, Adventure Rank) */}
      <section aria-label="Today’s progress" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Daily Goal</span>
            <span className="font-mono font-semibold tabular-nums text-[#16A34A]">
              {progress.dailyXp} / {progress.dailyGoalXp} XP
            </span>
          </div>
          <p className="mt-2 font-display text-xl font-extrabold text-[#172033]">
            {dailyReached ? 'Goal Complete!' : `${Math.max(0, progress.dailyGoalXp - progress.dailyXp)} XP to go`}
          </p>
          <div className="mt-3">
            <AnimatedProgressBar
              value={progress.dailyXp}
              max={progress.dailyGoalXp}
              colorClass={dailyReached ? 'bg-[#16A34A]' : 'bg-[#E5484D]'}
              label="Daily XP goal progress"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Learning Streak</span>
            <Flame className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.streakDays}{' '}
            <span className="text-sm font-semibold text-[#64748B]">
              {progress.streakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-2 text-xs text-[#64748B]">
            Keep your lantern lit with a quick lesson each day.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Total Experience</span>
            <Sparkles className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.xp}{' '}
            <span className="text-sm font-semibold text-[#64748B]">XP</span>
          </p>
          <p className="mt-2 text-xs text-[#64748B]">
            Level {rank.level} · {rank.title} ({rank.japaneseTitle})
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Lessons Mastered</span>
            <Trophy className="h-4 w-4 text-[#DB2777]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {completedCount}{' '}
            <span className="text-sm font-semibold text-[#64748B]">
              / {playableTotal} quests
            </span>
          </p>
          <p className="mt-2 text-xs text-[#64748B]">
            {progress.unlockedAchievementIds.length} achievements unlocked
          </p>
        </div>
      </section>

      {/* Road to Fluency: Foundation -> N5 -> N4 -> N3 + Quick Study Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#172033]">
                Your Journey Across Japan
              </h2>
              <p className="mt-0.5 text-sm text-[#64748B]">
                Step-by-step progression from your first Hiragana to JLPT N3.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('journey')}
              className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
            >
              View full map
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {tracks.map((item, idx) => (
              <motion.div
                key={item.track}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, ease: EASE_OUT_EXPO }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-[#172033]">
                      {item.track}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      · {item.regionLabel}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#475569]">
                    {item.completed}/{item.total} lessons
                  </span>
                </div>
                <AnimatedProgressBar
                  value={item.completed}
                  max={item.total}
                  heightClass="h-2.5"
                  colorClass={
                    item.track === 'Foundation'
                      ? 'bg-[#0284C7]'
                      : item.track === 'N5'
                        ? 'bg-[#DB2777]'
                        : item.track === 'N4'
                          ? 'bg-[#D97706]'
                          : 'bg-[#2563EB]'
                  }
                  label={`${item.track} progression`}
                />
              </motion.div>
            ))}
          </div>

          {/* 6 Destinations Strip */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-[#EDF2F9] pt-5 sm:grid-cols-3">
            {WORLD_REGIONS.map((region) => (
              <button
                key={region.id}
                type="button"
                onClick={() => onNavigate('journey')}
                className="flex items-center gap-2.5 rounded-xl border border-[#EDF2F9] bg-[#F8FAFD] p-2.5 text-left transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]"
              >
                <AdventureEmblem icon={region.icon} className="h-6 w-6 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-[#172033]">
                    {region.name}
                  </span>
                  <span className="block truncate text-[11px] text-[#64748B]">
                    {region.track}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Right 5 cols: Friendly Daily Side-Quests (Review, Speaking, Practice) */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-[#DCE4F0] bg-white p-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172033]">
              Daily Side Quests
            </h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              Short, friendly boosts between world-map lessons.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                aria-label="Refresh Due Concepts in Review Sanctuary"
                onClick={() => onNavigate('review')}
                className="tile-tactile flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF1F2] text-[#E5484D]">
                    <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-[#172033]">
                      Refresh Due Concepts
                    </span>
                    <span className="block text-xs text-[#64748B]">
                      {dueReviewCount > 0
                        ? `${dueReviewCount} item${dueReviewCount === 1 ? '' : 's'} ready for quick recall`
                        : 'All caught up — review anytime for +10 XP'}
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Open Dedicated Kanji Learning Center"
                onClick={() => onNavigate('kanji')}
                className="tile-tactile flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706]">
                    <Languages className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-[#172033]">
                      Kanji Learning Center (N5–N3)
                    </span>
                    <span className="block text-xs text-[#64748B]">
                      {ALL_KANJI.length} Kanji, animated/guided stroke order, radicals, drills &amp; level exams
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Open KOTO Community Resource Library"
                onClick={() => onNavigate('library')}
                className="tile-tactile flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <Library className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-[#172033]">
                      KOTO Community Library
                    </span>
                    <span className="block text-xs text-[#64748B]">
                      Browse and share moderated Japanese guides, sheets &amp; study packs
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Chat at Hana’s Bakery in Speaking Studio"
                onClick={() => onNavigate('speaking')}
                className="tile-tactile flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#16A34A]">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-display text-sm font-bold text-[#172033]">
                      Chat at Hana’s Bakery
                    </span>
                    <span className="block text-xs text-[#64748B]">
                      Guided Japanese dialogue, audio &amp; pitch rhythm
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
