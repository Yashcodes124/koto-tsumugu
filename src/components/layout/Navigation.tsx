import React from 'react';
import { LayoutGrid, Compass, BookOpen, Sliders } from 'lucide-react';
import type { AppView } from '../../types/koto';
import { Button } from '../ui/Button';

export interface NavigationProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onBeginStudy: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    mobileLabel: 'Home',
    icon: <LayoutGrid className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'modes',
    label: 'Modes',
    mobileLabel: 'Modes',
    icon: <Compass className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'lesson',
    label: 'Lesson',
    mobileLabel: 'Lesson',
    icon: <BookOpen className="w-4 h-4" aria-hidden="true" />,
  },
  {
    id: 'system',
    label: 'System',
    mobileLabel: 'System',
    icon: <Sliders className="w-4 h-4" aria-hidden="true" />,
  },
];

export function TopNavigation({ activeView, onNavigate, onBeginStudy }: NavigationProps) {
  return (
    <header className="sticky top-0 z-30 bg-washi/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-serif text-xl font-semibold tracking-[0.16em] text-sumi whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aizome"
        >
          KOTO
        </button>

        {/* Zone 2: 4 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={[
                  'relative py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aizome',
                  isActive ? 'text-sumi' : 'text-ash hover:text-sumi',
                ].join(' ')}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={[
                    'absolute left-0 right-0 bottom-0 h-[2px] transition-opacity duration-150',
                    isActive ? 'bg-aizome opacity-100' : 'bg-sumi opacity-0',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <Button variant="primary" size="sm" onClick={onBeginStudy}>
            Begin Study
          </Button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeView,
  onNavigate,
}: Pick<NavigationProps, 'activeView' | 'onNavigate'>) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-paper/95 backdrop-blur-sm border-t border-hairline"
    >
      <div className="grid grid-cols-4 h-full">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={[
                'relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium cursor-pointer transition-colors',
                'focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-aizome',
                isActive ? 'text-aizome' : 'text-ash hover:text-sumi',
              ].join(' ')}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-[2px] bg-aizome"
                />
              ) : null}
              {item.icon}
              <span className="whitespace-nowrap">{item.mobileLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function EditorialFooter({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  return (
    <footer className="border-t border-hairline mt-20 pb-20 md:pb-12 pt-10 bg-washi">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="font-serif text-base tracking-[0.14em] text-sumi font-medium">
            KOTO <span className="text-ash font-normal tracking-normal ml-2">言葉</span>
          </p>
          <p className="text-xs text-ash mt-1">
            Phase 1 Design Foundation · Japanese Editorial Language Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-graphite">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="hover:text-sumi underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
