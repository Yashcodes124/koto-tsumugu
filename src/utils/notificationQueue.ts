export type NotificationTone = 'success' | 'info' | 'warning' | 'error';

export interface NotificationAction {
  label: string;
  onClick: () => void;
}

export interface NotificationItem {
  id: string;
  tone: NotificationTone;
  title: string;
  message?: string;
  /** Milliseconds before auto-dismiss. 0 means persistent until manually dismissed. */
  durationMs: number;
  createdAt: number;
  action?: NotificationAction;
}

export interface NotifyInput {
  id?: string;
  tone: NotificationTone;
  title: string;
  message?: string;
  durationMs?: number;
  action?: NotificationAction;
}

export const MAX_VISIBLE_TOASTS = 4;

export const DEFAULT_NOTIFICATION_DURATION_MS: Record<NotificationTone, number> = {
  success: 4000,
  info: 4200,
  warning: 5500,
  error: 6500,
};

export function resolveNotificationDuration(
  tone: NotificationTone,
  durationMs?: number
): number {
  if (typeof durationMs === 'number' && Number.isFinite(durationMs) && durationMs >= 0) {
    return Math.round(durationMs);
  }
  return DEFAULT_NOTIFICATION_DURATION_MS[tone];
}

export function createNotification(
  input: NotifyInput,
  now: number,
  generatedId: string
): NotificationItem {
  const title = input.title.trim();
  const message = input.message?.trim() || undefined;
  return {
    id: input.id?.trim() || generatedId,
    tone: input.tone,
    title,
    message,
    durationMs: resolveNotificationDuration(input.tone, input.durationMs),
    createdAt: now,
    action: input.action,
  };
}

/**
 * Adds a notification to the visible queue while:
 * 1. Deduplicating by explicit `id` OR identical active `(tone, title, message)`
 *    so rapid repeated clicks refresh the existing toast instead of flooding.
 * 2. Capping visible items to `maxVisible`, evicting the oldest auto-dismissing
 *    toast first (falling back to the oldest item only if all are sticky).
 */
export function enqueueNotification(
  queue: readonly NotificationItem[],
  item: NotificationItem,
  maxVisible: number = MAX_VISIBLE_TOASTS
): NotificationItem[] {
  const limit = Math.max(1, Math.floor(maxVisible));

  const next = queue.filter((existing) => {
    if (existing.id === item.id) return false;
    const sameContent =
      existing.tone === item.tone &&
      existing.title === item.title &&
      (existing.message ?? '') === (item.message ?? '');
    return !sameContent;
  });

  next.push(item);

  while (next.length > limit) {
    const oldestNonStickyIdx = next.findIndex((entry) => entry.durationMs > 0);
    const evictIdx = oldestNonStickyIdx >= 0 ? oldestNonStickyIdx : 0;
    next.splice(evictIdx, 1);
  }

  return next;
}

export function dismissNotification(
  queue: readonly NotificationItem[],
  id: string
): NotificationItem[] {
  return queue.filter((item) => item.id !== id);
}

export function clearNotifications(): NotificationItem[] {
  return [];
}
