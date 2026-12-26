import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Cloud,
  GitMerge,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  MigrationChoice,
  PendingMigrationState,
} from '../../types/auth';
import { buildMigrationSummary } from '../../utils/progressMigration';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { SPRING_SNAPPY } from '../ui/AdventureMotion';

interface MigrationModalProps {
  pending: PendingMigrationState | null;
  busy: boolean;
  error: string | null;
  onResolve: (choice: MigrationChoice) => void;
}

export const MigrationModal: React.FC<MigrationModalProps> = ({
  pending,
  busy,
  error,
  onResolve,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pending) return;
    const focusTimer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const firstAction = container.querySelector<HTMLElement>(
        'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (firstAction) {
        firstAction.focus();
      } else {
        container.focus();
      }
    }, 20);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [pending]);

  if (!pending) return null;

  const hasCloud = Boolean(pending.cloudProgress);
  const summary = buildMigrationSummary(
    pending.cloudProgress,
    pending.localProgress
  );

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="koto-migration-title"
      >
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={SPRING_SNAPPY}
          className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-xl focus:outline-none"
        >
          <div className="flex items-center gap-4 border-b border-[#EDF2F9] bg-[#F8FAFD] px-6 py-5">
            <CompanionAvatar characterId="mochi" mood="explaining" size="md" />
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                Signed in as {pending.userEmail}
              </p>
              <h2
                id="koto-migration-title"
                className="font-display text-xl font-extrabold text-[#172033]"
              >
                {hasCloud
                  ? 'Keep or Merge Your Guest Progress?'
                  : 'Save Your Guest Progress to Cloud?'}
              </h2>
            </div>
          </div>

          <div className="space-y-5 p-6">
            <p className="text-sm leading-relaxed text-[#475569]">
              {hasCloud
                ? 'We found learning progress on this device and saved progress in your cloud account. Choose how you would like to continue—nothing is discarded until your cloud save succeeds.'
                : 'You already made progress as a guest on this device! Would you like Mochi to carry it into your new cloud account?'}
            </p>

            {/* Progress Comparison Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4">
                <p className="text-xs font-bold text-[#475569]">
                  Guest on This Device
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
                  {summary.localXp} XP
                </p>
                <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                  {summary.localLessonsCount} lesson
                  {summary.localLessonsCount === 1 ? '' : 's'} completed
                </p>
              </div>

              {hasCloud ? (
                <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                  <p className="text-xs font-bold text-[#1D4ED8]">
                    Cloud Account
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
                    {summary.cloudXp} XP
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569] tabular-nums">
                    {summary.cloudLessonsCount} lesson
                    {summary.cloudLessonsCount === 1 ? '' : 's'} completed
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-4">
                  <p className="text-xs font-bold text-[#15803D]">
                    Cloud Account
                  </p>
                  <p className="mt-1.5 font-display text-lg font-extrabold text-[#172033]">
                    Ready for First Sync
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    No cloud progress stored yet
                  </p>
                </div>
              )}
            </div>

            {hasCloud ? (
              <div className="rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3]/70 p-3.5 text-xs text-[#14532D]">
                <span className="font-display font-bold">Merged preview: </span>
                <span className="tabular-nums">
                  {summary.mergedXp} XP · {summary.mergedLessonsCount} unique lessons
                </span>
                {summary.overlappingLessonsCount > 0
                  ? ` (${summary.overlappingLessonsCount} overlapping lesson${
                      summary.overlappingLessonsCount === 1 ? '' : 's'
                    } deduplicated automatically)`
                  : ' (all completed lessons combined cleanly)'}
                .
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FFF1F2] p-3.5 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5 pt-1">
              {hasCloud ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve('merge')}
                    className="btn-tactile-matcha inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <GitMerge className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Merge Progress (Recommended)</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve('use_cloud')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2.5 font-display text-sm font-bold text-[#172033] hover:border-[#2563EB] hover:bg-[#EFF6FF]"
                  >
                    <Cloud className="h-4 w-4" aria-hidden="true" />
                    <span>Use Cloud Progress Only</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve('migrate_guest')}
                    className="btn-tactile-torii inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Save Guest Progress to Cloud</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve('start_fresh')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2.5 font-display text-sm font-bold text-[#475569] hover:border-[#94A3B8] hover:text-[#172033]"
                  >
                    Start Fresh in Cloud
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
