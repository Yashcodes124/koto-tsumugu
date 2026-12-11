import React from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  Home,
  MessageCircle,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import type { AppTab, LearnerProgress } from '../../types/adventure';
import { computeLearnerRank } from '../../utils/progression';

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  progress: LearnerProgress;
  dueReviewCount: number;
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
  { id: 'practice', label: 'Practice', shortLabel: 'Practice', icon: BookOpen },
  { id: 'speaking', label: 'Speaking', shortLabel: 'Speak', icon: MessageCircle },
  { id: 'review', label: 'Review', shortLabel: 'Review', icon: RotateCcw },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  progress,
  dueReviewCount,
  children,
}) => {
  const rank = computeLearnerRank(progress.xp);

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#172033]">
      {/* Mobile slim top bar (height ~52px, paired with ~62px bottom nav = 114px < 15% of 844px) */}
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

        <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
          <span className="flex items-center gap-1 text-[#D97706]">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>{progress.streakDays}d</span>
          </span>
          <span className="flex items-center gap-1 text-[#2563EB]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{progress.xp} XP</span>
          </span>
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

            <nav aria-label="Main navigation" className="mt-7 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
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

          {/* Compact traveler status footer inside rail */}
          <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span className="font-semibold text-[#172033]">
                Lv.{rank.level} · {rank.title}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#2563EB]">
                {progress.xp} XP
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#D97706] tabular-nums">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {progress.streakDays} day streak
              </span>
              <span className="font-mono text-[#475569] tabular-nums">
                {progress.dailyXp}/{progress.dailyGoalXp} today
              </span>
            </div>
          </div>
        </aside>

        {/* Main stage */}
        <main className="min-w-0 flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-[1060px]">{children}</div>
        </main>
      </div>

      {/* Mobile bottom tab navigation (62px tall, >= 44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-[62px] grid-cols-6 border-t border-[#DCE4F0] bg-white/95 backdrop-blur-sm lg:hidden"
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
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB] ${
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
