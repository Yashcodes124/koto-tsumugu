import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudOff,
  Compass,
  Flame,
  Home,
  Info,
  Languages,
  Library,
  Loader2,
  LogIn,
  MessageCircle,
  RotateCcw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { AppTab, LearnerProgress } from '../../types/adventure';
import type {
  AuthCallbackNotice,
  AuthNoticeAction,
  AuthUserSummary,
  SyncStatus,
} from '../../types/auth';
import { computeLearnerRank } from '../../utils/progression';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  progress: LearnerProgress;
  dueReviewCount: number;
  authUser: AuthUserSummary | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  authNotice?: AuthCallbackNotice | null;
  onDismissAuthNotice?: () => void;
  onAuthNoticeAction?: (action: AuthNoticeAction) => void;
  onOpenAuthModal: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'journey', label: 'Learning Journey', shortLabel: 'Journey', icon: Compass },
  { id: 'kanji', label: 'Kanji Center', shortLabel: 'Kanji', icon: Languages },
  { id: 'practice', label: 'Practice', shortLabel: 'Practice', icon: BookOpen },
  { id: 'speaking', label: 'Speaking', shortLabel: 'Speak', icon: MessageCircle },
  { id: 'review', label: 'Review', shortLabel: 'Review', icon: RotateCcw },
  { id: 'library', label: 'Community Library', shortLabel: 'Library', icon: Library },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

const SYNC_LABEL: Record<SyncStatus, { text: string; toneClass: string }> = {
  local: { text: 'Guest · Saved on device', toneClass: 'text-[#64748B]' },
  loading: { text: 'Loading cloud journey...', toneClass: 'text-[#2563EB]' },
  syncing: { text: 'Syncing to cloud...', toneClass: 'text-[#2563EB]' },
  synced: { text: 'Synced to cloud', toneClass: 'text-[#15803D]' },
  offline: { text: 'Offline · Saved locally', toneClass: 'text-[#B45309]' },
  error: { text: 'Sync paused · Saved locally', toneClass: 'text-[#B45309]' },
  session_expired: { text: 'Session expired', toneClass: 'text-[#C23035]' },
};

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  progress,
  dueReviewCount,
  authUser,
  syncStatus,
  syncError,
  authNotice,
  onDismissAuthNotice,
  onAuthNoticeAction,
  onOpenAuthModal,
  children,
}) => {
  const rank = computeLearnerRank(progress.xp);
  const syncMeta = SYNC_LABEL[syncStatus];

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#172033]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-[#172033] focus:px-4 focus:py-2.5 focus:font-display focus:text-sm focus:font-bold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#2563EB]"
      >
        Skip to main content
      </a>
      {/* Mobile slim top bar (height 52px, paired with 62px bottom nav = 114px < 15% of 844px) */}
      <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-[#DCE4F0] bg-white/95 px-4 backdrop-blur-sm lg:hidden">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#172033] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E5484D] text-xs font-bold text-white">
            言
          </span>
          <span>KOTO</span>
        </button>

        <div className="flex items-center gap-3 text-xs font-semibold tabular-nums">
          <span className="flex items-center gap-1 text-[#D97706]">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>{progress.streakDays}d</span>
          </span>
          <span className="flex items-center gap-1 text-[#2563EB]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{progress.xp} XP</span>
          </span>
          {!authUser ? (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[36px] rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 py-1 text-xs font-bold text-[#1D4ED8] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              aria-label={`Account: ${authUser.profile.displayName}`}
              className="min-h-[36px] max-w-[84px] truncate rounded-lg bg-[#EFF6FF] px-2 py-1 text-xs font-bold text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              {authUser.profile.displayName}
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Desktop left adventure navigation rail */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[248px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-[#DCE4F0] lg:bg-white lg:px-4 lg:py-6">
          <div>
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#F6F8FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5484D] font-display text-lg font-extrabold text-white shadow-sm">
                言
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xl font-extrabold leading-none tracking-tight text-[#172033]">
                  KOTO
                </span>
                <span className="mt-1 block text-xs text-[#64748B]">
                  Japan Adventure
                </span>
              </span>
            </button>

            <nav aria-label="Main navigation" className="mt-5 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]'
                        : 'text-[#475569] hover:bg-[#F6F8FC] hover:text-[#172033]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'review' && dueReviewCount > 0 ? (
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#E5484D]">
                        {dueReviewCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Traveler status & Account/Cloud sync card */}
          <div className="space-y-2.5">
            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span className="truncate font-semibold text-[#172033]">
                  Lv.{rank.level} · {rank.title}
                </span>
                <span className="font-mono font-semibold tabular-nums text-[#2563EB] shrink-0">
                  {progress.xp} XP
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#D97706] tabular-nums">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  {progress.streakDays}d streak
                </span>
                <span className="font-mono text-[#475569] tabular-nums">
                  {progress.dailyXp}/{progress.dailyGoalXp} today
                </span>
              </div>

              <div className="mt-3 border-t border-[#E2E8F0] pt-3">
                {authUser ? (
                  <button
                    type="button"
                    onClick={() => onSelectTab('profile')}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs hover:opacity-85"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display font-bold text-[#172033]">
                        {authUser.profile.displayName}
                      </span>
                      <span
                        className={`mt-0.5 flex items-center gap-1 font-medium ${syncMeta.toneClass}`}
                      >
                        {syncStatus === 'syncing' || syncStatus === 'loading' ? (
                          <Loader2 className="h-3 w-3 animate-spin shrink-0" aria-hidden="true" />
                        ) : syncStatus === 'synced' ? (
                          <Cloud className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <CloudOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">{syncMeta.text}</span>
                      </span>
                    </span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      {syncMeta.text}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenAuthModal}
                      className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 font-display text-xs font-bold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] whitespace-nowrap"
                    >
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign In to Sync</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main stage */}
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 pt-5 pb-24 focus:outline-none sm:px-6 lg:px-10 lg:py-8"
        >
          <div className="mx-auto max-w-[1060px]">
            {authNotice ? (
              <div
                role={authNotice.tone === 'error' ? 'alert' : 'status'}
                className={`mb-5 flex flex-wrap items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs ${
                  authNotice.tone === 'success'
                    ? 'border-[#BBF7D0] bg-[#ECFDF3] text-[#14532D]'
                    : authNotice.tone === 'error'
                      ? 'border-[#FECACA] bg-[#FFF1F2] text-[#991B1B]'
                      : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  {authNotice.tone === 'success' ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                  ) : authNotice.tone === 'error' ? (
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold leading-snug">
                      {authNotice.title}
                    </p>
                    <p className="mt-0.5 leading-relaxed opacity-95">
                      {authNotice.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {authNotice.action && onAuthNoticeAction ? (
                    <button
                      type="button"
                      onClick={() => onAuthNoticeAction(authNotice.action!)}
                      className={`rounded-lg px-3 py-1.5 font-display text-xs font-bold text-white whitespace-nowrap transition-opacity hover:opacity-90 ${
                        authNotice.tone === 'success'
                          ? 'bg-[#16A34A]'
                          : authNotice.tone === 'error'
                            ? 'bg-[#E5484D]'
                            : 'bg-[#2563EB]'
                      }`}
                    >
                      {authNotice.actionLabel ?? 'Continue'}
                    </button>
                  ) : null}
                  {onDismissAuthNotice ? (
                    <button
                      type="button"
                      onClick={onDismissAuthNotice}
                      aria-label="Dismiss notification"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg opacity-70 transition-opacity hover:bg-black/5 hover:opacity-100"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {syncStatus === 'session_expired' || syncError ? (
              <div
                role="alert"
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-medium text-[#92400E]"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                  <span>
                    {syncError ??
                      'Your cloud session expired. Sign in again to keep syncing—your progress stays safe on this device.'}
                  </span>
                </span>
                {syncStatus === 'session_expired' ? (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="rounded-lg bg-[#D97706] px-3 py-1.5 font-display text-xs font-bold text-white whitespace-nowrap"
                  >
                    Sign In Again
                  </button>
                ) : null}
              </div>
            ) : null}

            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom tab navigation (62px tall, horizontally scrollable for 8 tabs, >= 44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-[62px] items-stretch overflow-x-auto border-t border-[#DCE4F0] bg-white/95 backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] min-w-[64px] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB] ${
                isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
