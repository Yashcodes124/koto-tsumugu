import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { LearnerProgress } from '../../types/adventure';
import { ACHIEVEMENTS, LESSONS } from '../../data/curriculum';
import {
  computeLearnerRank,
  computeTrackProgress,
} from '../../utils/progression';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { AnimatedProgressBar } from '../ui/AdventureMotion';
import { AdventureEmblem } from '../ui/IllustrationIcons';

interface ProfileViewProps {
  progress: LearnerProgress;
  onResetProgress: () => void;
}

const JLPT_N5_SAMPLE_CHECK = [
  {
    id: 'n5-1',
    prompt: 'Select the correct particle: でんしゃ [ ___ ] えき に いきます。',
    options: ['で', 'を', 'の', 'か'],
    answer: 'で',
  },
  {
    id: 'n5-2',
    prompt: 'What is the reading of 山?',
    options: ['やま', 'みず', 'ひ', 'ほん'],
    answer: 'やま',
  },
  {
    id: 'n5-3',
    prompt: 'Choose the polite way to ask “Is this coffee?”:',
    options: [
      'これはコーヒーですか。',
      'これはコーヒーをです。',
      'コーヒーはこれですに。',
      'コーヒーをください。',
    ],
    answer: 'これはコーヒーですか。',
  },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  progress,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [jlptOpen, setJlptOpen] = useState(false);
  const [jlptAnswers, setJlptAnswers] = useState<Record<string, string>>({});
  const [jlptSubmitted, setJlptSubmitted] = useState(false);

  const rank = computeLearnerRank(progress.xp);
  const tracks = computeTrackProgress(progress);
  const completedCount = Object.keys(progress.completedLessons).length;
  const playableCount = LESSONS.filter((l) => l.isPlayable).length;
  const unlockedSet = new Set(progress.unlockedAchievementIds);

  const jlptScore = JLPT_N5_SAMPLE_CHECK.filter(
    (q) => jlptAnswers[q.id] === q.answer
  ).length;

  return (
    <div className="space-y-7">
      {/* Traveler Banner */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <CompanionAvatar
              characterId="mochi"
              mood={completedCount > 0 ? 'celebrating' : 'happy'}
              size="lg"
            />
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                Level {rank.level} · {rank.japaneseTitle}
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172033] sm:text-3xl">
                {progress.learnerName} — {rank.title}
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">
                {rank.currentLevelXp} / {rank.nextLevelXp} XP toward Level {rank.level + 1}
              </p>
              <div className="mt-3 max-w-xs">
                <AnimatedProgressBar
                  value={rank.currentLevelXp}
                  max={rank.nextLevelXp}
                  colorClass="bg-[#2563EB]"
                  heightClass="h-2.5"
                  label="Experience toward next level"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmReset ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FFF1F2] p-2">
                <span className="px-2 text-xs font-semibold text-[#991B1B]">
                  Reset all local progress?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-[#E5484D] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#475569]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-2 text-xs font-bold text-[#475569] hover:border-[#94A3B8] hover:text-[#172033]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Journey</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Study Statistics */}
      <section aria-label="Learning statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Total XP</span>
            <Sparkles className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.xp}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Quests Cleared</span>
            <Trophy className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {completedCount} / {playableCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Practice &amp; Speaking</span>
            <Award className="h-4 w-4 text-[#DB2777]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.practiceSessionsCompleted + progress.speakingSessionsCompleted}
          </p>
        </div>
      </section>

      {/* Foundation -> N3 Mastery Track */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#172033]">
          Foundation to JLPT N3 Mastery
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {tracks.map((t) => (
            <div
              key={t.track}
              className="rounded-2xl border border-[#EDF2F9] bg-[#F8FAFD] p-4"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-display font-bold text-[#172033]">
                  {t.track} · {t.regionLabel}
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[#2563EB]">
                  {t.percent}%
                </span>
              </div>
              <div className="mt-2.5">
                <AnimatedProgressBar
                  value={t.completed}
                  max={t.total}
                  heightClass="h-2.5"
                  colorClass={
                    t.percent === 100 ? 'bg-[#16A34A]' : 'bg-[#2563EB]'
                  }
                  label={`${t.track} mastery`}
                />
              </div>
              <p className="mt-2 text-xs text-[#64748B]">
                {t.completed} of {t.total} chapter quests completed
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements Medal Gallery */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172033]">
              Adventure Achievements
            </h2>
            <p className="text-xs text-[#64748B]">
              {progress.unlockedAchievementIds.length} of {ACHIEVEMENTS.length} badges earned
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 ${
                  unlocked
                    ? 'border-[#BBF7D0] bg-[#ECFDF3]/60'
                    : 'border-[#EDF2F9] bg-[#F8FAFD] opacity-80'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    unlocked ? 'bg-white shadow-sm' : 'bg-[#E2E8F0]/70 grayscale'
                  }`}
                >
                  <AdventureEmblem icon={badge.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs">
                    {unlocked ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                    )}
                    <span
                      className={`font-bold ${
                        unlocked ? 'text-[#15803D]' : 'text-[#64748B]'
                      }`}
                    >
                      {unlocked ? 'Unlocked' : 'Locked'} · +{badge.xpBonus} XP
                    </span>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-[#172033]">
                    {badge.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Separate JLPT Readiness Check (kept intentionally separate from everyday friendly learning) */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#172033]">
                JLPT N5 Readiness Assessment
              </h2>
              <p className="mt-0.5 text-sm text-[#475569]">
                Optional, exam-style diagnostic kept separate from everyday friendly adventure lessons.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setJlptOpen((v) => !v);
              setJlptSubmitted(false);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-2 font-display text-xs font-bold text-[#172033] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
          >
            {jlptOpen ? 'Close Assessment' : 'Open N5 Readiness Check'}
          </button>
        </div>

        {jlptOpen ? (
          <div className="mt-6 space-y-5 border-t border-[#EDF2F9] pt-5">
            {JLPT_N5_SAMPLE_CHECK.map((q, idx) => (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-bold text-[#172033]">
                  {idx + 1}. {q.prompt}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected = jlptAnswers[q.id] === opt;
                    const isCorrect = jlptSubmitted && opt === q.answer;
                    const isWrong = jlptSubmitted && selected && opt !== q.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setJlptAnswers((prev) => ({ ...prev, [q.id]: opt }))
                        }
                        className={`min-h-[44px] rounded-xl border px-4 py-2 text-left text-sm font-medium transition-colors ${
                          isCorrect
                            ? 'border-[#16A34A] bg-[#ECFDF3] font-bold text-[#14532D]'
                            : isWrong
                              ? 'border-[#E5484D] bg-[#FFF1F2] text-[#991B1B]'
                              : selected
                                ? 'border-[#2563EB] bg-[#EFF6FF] font-bold text-[#1D4ED8]'
                                : 'border-[#DCE4F0] bg-white text-[#172033] hover:border-[#94A3B8]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {jlptSubmitted ? (
                <p className="font-display text-sm font-bold text-[#172033]">
                  Diagnostic Score: {jlptScore} / {JLPT_N5_SAMPLE_CHECK.length}{' '}
                  {jlptScore === JLPT_N5_SAMPLE_CHECK.length
                    ? '— Ready for N5 Sakura District & beyond!'
                    : '— Keep exploring Foundation Village & Sakura District quests!'}
                </p>
              ) : (
                <p className="text-xs text-[#64748B]">
                  Answer all 3 items and grade your readiness.
                </p>
              )}

              <button
                type="button"
                onClick={() => setJlptSubmitted(true)}
                className="btn-tactile-indigo inline-flex min-h-[42px] items-center rounded-xl px-5 py-2 font-display text-xs font-bold whitespace-nowrap"
              >
                Grade Readiness Check
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};
