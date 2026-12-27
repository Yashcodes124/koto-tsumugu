import type { LearnerProgress } from '../types/adventure';

const LOCAL_ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Resolves a Date, ISO timestamp string, or YYYY-MM-DD string to a consistent
 * local calendar date (`YYYY-MM-DD`). Never mixes UTC string slicing with local dates.
 */
export function resolveLocalIsoDate(nowOrIso?: Date | string): string {
  if (!nowOrIso) return getTodayIsoDate();
  if (nowOrIso instanceof Date) {
    return Number.isFinite(nowOrIso.getTime())
      ? getTodayIsoDate(nowOrIso)
      : getTodayIsoDate();
  }
  const trimmed = nowOrIso.trim();
  if (LOCAL_ISO_DATE_RE.test(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (!Number.isFinite(parsed)) return getTodayIsoDate();
  return getTodayIsoDate(new Date(parsed));
}

function parseLocalIsoToDayNumber(isoDate: string): number | null {
  if (!LOCAL_ISO_DATE_RE.test(isoDate)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return null;
  }
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return Math.floor(check.getTime() / 86_400_000);
}

/**
 * Computes signed whole calendar-day difference: `toIso - fromIso`.
 * Returns `null` if either date is uninitialized or malformed.
 */
export function diffCalendarDays(
  fromIso: string | undefined | null,
  toIso: string
): number | null {
  if (!fromIso) return null;
  const fromDay = parseLocalIsoToDayNumber(fromIso);
  const toDay = parseLocalIsoToDayNumber(toIso);
  if (fromDay === null || toDay === null) return null;
  return toDay - fromDay;
}

/**
 * Passive read/sanitization rollover: resets stale `dailyXp` when the local
 * calendar date has advanced and resets `streakDays` to 1 after one or more
 * missed calendar days. Preserves `lastActiveDate` when `diff === 1` so the
 * learner's first real activity on the consecutive day still increments the streak.
 */
export function normalizeDailyStateForRead(
  progress: LearnerProgress,
  todayIso = getTodayIsoDate()
): LearnerProgress {
  const safeToday = resolveLocalIsoDate(todayIso);
  const diff = diffCalendarDays(progress.lastActiveDate, safeToday);

  if (diff === null) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: Math.max(1, progress.streakDays || 1),
      lastActiveDate: safeToday,
    };
  }
  if (diff <= 0) {
    return {
      ...progress,
      streakDays: Math.max(1, progress.streakDays || 1),
    };
  }
  if (diff === 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: Math.max(1, progress.streakDays || 1),
    };
  }
  // diff > 1: missed at least one full calendar day
  return {
    ...progress,
    dailyXp: 0,
    streakDays: 1,
  };
}

/**
 * Central pure daily-rollover helper applied before every XP/activity mutator.
 * - Uninitialized/invalid `lastActiveDate`: resets `dailyXp` to 0, keeps streak >= 1, sets today.
 * - Same day (`diff === 0`): preserves `dailyXp` and `streakDays`.
 * - Next consecutive day (`diff === 1`): resets `dailyXp` to 0, advances `streakDays` by +1, sets today.
 * - Missed >= 1 calendar day (`diff > 1`): resets `dailyXp` to 0, resets `streakDays` to 1, sets today.
 * - Clock skew (`diff < 0`): preserves `dailyXp` and `streakDays` safely.
 */
export function applyDailyRollover(
  progress: LearnerProgress,
  todayIso = getTodayIsoDate()
): LearnerProgress {
  const safeToday = resolveLocalIsoDate(todayIso);
  const baseStreak = Math.max(1, progress.streakDays || 1);
  const diff = diffCalendarDays(progress.lastActiveDate, safeToday);

  if (diff === null) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: baseStreak,
      lastActiveDate: safeToday,
    };
  }
  if (diff === 0) {
    return {
      ...progress,
      streakDays: baseStreak,
      lastActiveDate: safeToday,
    };
  }
  if (diff === 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: baseStreak + 1,
      lastActiveDate: safeToday,
    };
  }
  if (diff > 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: 1,
      lastActiveDate: safeToday,
    };
  }
  // diff < 0 (future stored date due to clock/timezone shift): do not wipe state
  return {
    ...progress,
    streakDays: baseStreak,
  };
}
