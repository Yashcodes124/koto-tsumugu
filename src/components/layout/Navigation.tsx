import React from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, Compass, BookOpen, Sliders } from 'lucide-react';
import type { AppView } from '../../types/koto';
import { Button } from '../ui/Button';
import { KOTO_EASE } from '../ui/MotionPrimitives';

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
    <header className="sticky top-0 z-30 bg-mineral/92 backdrop-blur-md border-b border-plum-line">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="font-serif text-xl font-semibold tracking-[0.18em] text-night-plum whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-persimmon-deep hover:text-mulberry transition-colors"
        >
          KOTO
        </button>

        {/* Zone 2: 4 concise single-line text links with sliding Motion indicator */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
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
                  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-persimmon-deep',
                  isActive ? 'text-night-plum' : 'text-ink-muted hover:text-night-plum',
                ].join(' ')}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <motion.span
                    layoutId="koto-nav-underline"
                    transition={{ duration: 0.28, ease: KOTO_EASE }}
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-persimmon-deep"
                  />
                ) : null}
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
      className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-paper/95 backdrop-blur-md border-t border-plum-line"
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
                'focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-persimmon-deep',
                isActive ? 'text-persimmon-deep' : 'text-ink-muted hover:text-ink',
              ].join(' ')}
            >
              {isActive ? (
                <motion.span
                  layoutId="koto-mobile-tab-bar"
                  transition={{ duration: 0.25, ease: KOTO_EASE }}
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-[2px] bg-persimmon-deep"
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
    <footer className="bg-night-plum text-paper border-t border-brass/30 mt-20 pb-20 md:pb-12 pt-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="font-serif text-lg tracking-[0.16em] text-paper font-medium">
            KOTO <span className="text-brass font-normal tracking-normal ml-2">言葉</span>
          </p>
          <p className="text-xs text-wisteria mt-1.5">
            Murasaki After Rain · Japanese Editorial Language Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-wisteria">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="hover:text-paper underline-offset-4 hover:underline cursor-pointer whitespace-nowrap transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
