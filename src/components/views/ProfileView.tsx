import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Flame,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { JlptTrack, LearnerProgress } from '../../types/adventure';
import type { AuthUserSummary, SyncStatus } from '../../types/auth';
import { ACHIEVEMENTS, LESSONS } from '../../data/curriculum';
import {
  computeLearnerRank,
  computeTrackProgress,
} from '../../utils/progression';
import { resolveAvatarCharacter } from '../../services/authService';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { AnimatedProgressBar } from '../ui/AdventureMotion';
import { AdventureEmblem } from '../ui/IllustrationIcons';

interface ProfileViewProps {
  progress: LearnerProgress;
  authUser: AuthUserSummary | null;
  syncStatus: SyncStatus;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
  onSignOut: () => Promise<void>;
  onUpdateDisplayName: (
    displayName: string,
    preferredLevel: JlptTrack
  ) => Promise<{ ok: boolean; error?: string }>;
  onManualSync: () => Promise<void>;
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

const SYNC_STATUS_COPY: Record<SyncStatus, string> = {
  local: 'Guest mode · Saved locally on this device',
  loading: 'Loading cloud progress...',
  syncing: 'Syncing progress to Supabase...',
  synced: 'All progress synced to cloud',
  offline: 'Offline · Saved locally until reconnected',
  error: 'Cloud sync paused · Retry anytime',
  session_expired: 'Session expired · Sign in again to sync',
};

export const ProfileView: React.FC<ProfileViewProps> = ({
  progress,
  authUser,
  syncStatus,
  onOpenAuthModal,
  onSignOut,
  onUpdateDisplayName,
  onManualSync,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [jlptOpen, setJlptOpen] = useState(false);
  const [jlptAnswers, setJlptAnswers] = useState<Record<string, string>>({});
  const [jlptSubmitted, setJlptSubmitted] = useState(false);

  const [nameInput, setNameInput] = useState(
    authUser?.profile.displayName ?? progress.learnerName
  );
  const [levelInput, setLevelInput] = useState<JlptTrack>(
    authUser?.profile.preferredLevel ?? 'Foundation'
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setNameInput(authUser?.profile.displayName ?? progress.learnerName);
    setLevelInput(authUser?.profile.preferredLevel ?? 'Foundation');
  }, [authUser, progress.learnerName]);

  const rank = computeLearnerRank(progress.xp);
  const tracks = computeTrackProgress(progress);
  const completedCount = Object.keys(progress.completedLessons).length;
  const playableCount = LESSONS.filter((l) => l.isPlayable).length;
  const unlockedSet = new Set(progress.unlockedAchievementIds);

  const jlptScore = JLPT_N5_SAMPLE_CHECK.filter(
    (q) => jlptAnswers[q.id] === q.answer
  ).length;

  const displayName = authUser?.profile.displayName ?? progress.learnerName;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);
    const res = await onUpdateDisplayName(nameInput, levelInput);
    setSavingProfile(false);
    setProfileMessage(res.ok ? 'Profile saved.' : res.error ?? 'Could not save profile.');
  };

  const handleSignOutClick = async () => {
    setSigningOut(true);
    await onSignOut();
    setSigningOut(false);
  };

  return (
    <div className="space-y-7">
      {/* Traveler Banner */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <CompanionAvatar
              characterId={resolveAvatarCharacter(authUser?.profile.avatarUrl)}
              mood={completedCount > 0 ? 'celebrating' : 'happy'}
              size="lg"
            />
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                Level {rank.level} · {rank.japaneseTitle}
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172033] sm:text-3xl">
                {displayName} — {rank.title}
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
                  {authUser
                    ? 'Reset your cloud & local progress?'
                    : 'Reset all local progress?'}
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

      {/* Account & Cloud Synchronization Panel */}
      <section
        aria-label="Account and cloud synchronization"
        className="rounded-3xl border border-[#DCE4F0] bg-white p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
              {syncStatus === 'synced' ? (
                <Cloud className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
              ) : syncStatus === 'syncing' || syncStatus === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" aria-hidden="true" />
              ) : (
                <CloudOff className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              )}
              <span>{SYNC_STATUS_COPY[syncStatus]}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-[#172033]">
              {authUser ? 'Cloud Account & Settings' : 'Save Your Progress Across Devices'}
            </h2>
            <p className="mt-0.5 text-sm text-[#475569]">
              {authUser
                ? `Signed in as ${authUser.email}. Your lessons, XP, and review cards sync automatically.`
                : 'You are currently learning as a guest. Create an account or log in anytime—your guest progress can be migrated safely without losing a single XP.'}
            </p>
          </div>

          {authUser ? (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void onManualSync()}
                disabled={syncStatus === 'syncing' || syncStatus === 'loading'}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-2 font-display text-xs font-bold text-[#172033] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncStatus === 'syncing' ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>Sync Now</span>
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleSignOutClick()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FFF1F2] px-4 py-2 font-display text-xs font-bold text-[#C23035] hover:bg-[#FFE4E6] whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{signingOut ? 'Signing Out...' : 'Log Out'}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuthModal('register')}
                className="btn-tactile-torii inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-xs font-bold whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Create Account</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal('login')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-2.5 font-display text-xs font-bold text-[#172033] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Log In</span>
              </button>
            </div>
          )}
        </div>

        {/* Display Name & Preferred Track Form for Authenticated Users */}
        {authUser ? (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 grid gap-4 border-t border-[#EDF2F9] pt-5 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-bold text-[#334155]"
              >
                Profile Display Name
              </label>
              <input
                id="profile-display-name"
                type="text"
                maxLength={60}
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3.5 py-2 text-sm text-[#172033] outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="profile-preferred-level"
                className="block text-xs font-bold text-[#334155]"
              >
                Goal Level
              </label>
              <select
                id="profile-preferred-level"
                value={levelInput}
                onChange={(e) => setLevelInput(e.target.value as JlptTrack)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3.5 py-2 text-sm text-[#172033] outline-none focus:border-[#2563EB] focus:bg-white"
              >
                <option value="Foundation">Foundation (Hiragana &amp; Basics)</option>
                <option value="N5">JLPT N5 (Sakura District)</option>
                <option value="N4">JLPT N4 (Autumn Kyoto)</option>
                <option value="N3">JLPT N3 (Mountain Journey)</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-tactile-indigo inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-display text-xs font-bold whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>

            {profileMessage ? (
              <p className="text-xs font-semibold text-[#15803D] sm:col-span-12">
                {profileMessage}
              </p>
            ) : null}
          </form>
        ) : null}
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

      {/* Separate JLPT Readiness Check */}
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
