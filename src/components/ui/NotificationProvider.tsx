import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import {
  clearNotifications,
  createNotification,
  dismissNotification,
  enqueueNotification,
  type NotificationItem,
  type NotificationTone,
  type NotifyInput,
} from '../../utils/notificationQueue';
import { EASE_OUT_EXPO } from './AdventureMotion';

export interface NotifyOptions {
  id?: string;
  message?: string;
  durationMs?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface NotifyApi {
  push: (input: NotifyInput) => string;
  success: (title: string, options?: NotifyOptions) => string;
  info: (title: string, options?: NotifyOptions) => string;
  warning: (title: string, options?: NotifyOptions) => string;
  error: (title: string, options?: NotifyOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const NOOP_NOTIFY: NotifyApi = {
  push: (input) => input.id ?? '',
  success: () => '',
  info: () => '',
  warning: () => '',
  error: () => '',
  dismiss: () => undefined,
  clear: () => undefined,
};

const NotificationContext = createContext<NotifyApi>(NOOP_NOTIFY);

export function useNotify(): NotifyApi {
  return useContext(NotificationContext);
}

const TONE_META: Record<
  NotificationTone,
  {
    container: string;
    iconWrap: string;
    iconColor: string;
    titleColor: string;
    messageColor: string;
    barColor: string;
    actionBtn: string;
    role: 'status' | 'alert';
    live: 'polite' | 'assertive';
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  success: {
    container: 'border-[#BBF7D0] bg-white shadow-[0_12px_30px_-8px_rgba(22,163,74,0.18)]',
    iconWrap: 'bg-[#ECFDF3] border border-[#BBF7D0]',
    iconColor: 'text-[#16A34A]',
    titleColor: 'text-[#172033]',
    messageColor: 'text-[#475569]',
    barColor: 'bg-[#16A34A]',
    actionBtn: 'bg-[#16A34A] text-white hover:bg-[#15803D]',
    role: 'status',
    live: 'polite',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-[#BFDBFE] bg-white shadow-[0_12px_30px_-8px_rgba(37,99,235,0.18)]',
    iconWrap: 'bg-[#EFF6FF] border border-[#BFDBFE]',
    iconColor: 'text-[#2563EB]',
    titleColor: 'text-[#172033]',
    messageColor: 'text-[#475569]',
    barColor: 'bg-[#2563EB]',
    actionBtn: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]',
    role: 'status',
    live: 'polite',
    Icon: Info,
  },
  warning: {
    container: 'border-[#FDE68A] bg-white shadow-[0_12px_30px_-8px_rgba(217,119,6,0.2)]',
    iconWrap: 'bg-[#FFFBEB] border border-[#FDE68A]',
    iconColor: 'text-[#D97706]',
    titleColor: 'text-[#172033]',
    messageColor: 'text-[#475569]',
    barColor: 'bg-[#D97706]',
    actionBtn: 'bg-[#D97706] text-white hover:bg-[#B45309]',
    role: 'alert',
    live: 'assertive',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-[#FECACA] bg-white shadow-[0_12px_30px_-8px_rgba(229,72,77,0.22)]',
    iconWrap: 'bg-[#FFF1F2] border border-[#FECACA]',
    iconColor: 'text-[#E5484D]',
    titleColor: 'text-[#172033]',
    messageColor: 'text-[#475569]',
    barColor: 'bg-[#E5484D]',
    actionBtn: 'bg-[#E5484D] text-white hover:bg-[#C23035]',
    role: 'alert',
    live: 'assertive',
    Icon: AlertCircle,
  },
};

interface ToastCardProps {
  item: NotificationItem;
  onDismiss: (id: string) => void;
}

const ToastCard: React.FC<ToastCardProps> = ({ item, onDismiss }) => {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(item.durationMs);
  const startedAtRef = useRef<number>(Date.now());
  const timerRef = useRef<number | null>(null);
  const meta = TONE_META[item.tone];
  const Icon = meta.Icon;

  useEffect(() => {
    remainingRef.current = item.durationMs;
  }, [item.id, item.createdAt, item.durationMs]);

  useEffect(() => {
    if (item.durationMs <= 0 || paused) return;

    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      onDismiss(item.id);
    }, Math.max(0, remainingRef.current));

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [item.id, item.createdAt, item.durationMs, paused, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      role={meta.role}
      aria-live={meta.live}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border ${meta.container}`}
    >
      <div className="flex items-start gap-3 p-3.5 pr-2.5">
        <span
          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.iconWrap}`}
          aria-hidden="true"
        >
          <Icon className={`h-4 w-4 ${meta.iconColor}`} />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className={`font-display text-sm font-bold leading-snug ${meta.titleColor}`}>
            {item.title}
          </p>
          {item.message ? (
            <p className={`mt-0.5 text-xs leading-relaxed ${meta.messageColor}`}>
              {item.message}
            </p>
          ) : null}
          {item.action ? (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick();
                onDismiss(item.id);
              }}
              className={`mt-2 inline-flex min-h-[30px] items-center rounded-lg px-3 py-1 font-display text-xs font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${meta.actionBtn}`}
            >
              {item.action.label}
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label={`Dismiss notification: ${item.title}`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#172033] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {item.durationMs > 0 ? (
        <div
          className="h-[3px] w-full bg-[#EDF2F9]"
          aria-hidden="true"
        >
          <motion.div
            key={`${item.id}-${item.createdAt}`}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: paused ? undefined : 0 }}
            transition={{
              duration: Math.max(0.1, remainingRef.current / 1000),
              ease: 'linear',
            }}
            style={{ transformOrigin: '0% 50%' }}
            className={`h-full w-full ${meta.barColor} opacity-80`}
          />
        </div>
      ) : null}
    </motion.div>
  );
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => dismissNotification(prev, id));
  }, []);

  const clear = useCallback(() => {
    setItems(clearNotifications());
  }, []);

  const push = useCallback((input: NotifyInput): string => {
    seqRef.current += 1;
    const item = createNotification(
      input,
      Date.now(),
      `koto-toast-${Date.now()}-${seqRef.current}`
    );
    setItems((prev) => enqueueNotification(prev, item));
    return item.id;
  }, []);

  const api = useMemo<NotifyApi>(
    () => ({
      push,
      success: (title, options) => push({ tone: 'success', title, ...options }),
      info: (title, options) => push({ tone: 'info', title, ...options }),
      warning: (title, options) => push({ tone: 'warning', title, ...options }),
      error: (title, options) => push({ tone: 'error', title, ...options }),
      dismiss,
      clear,
    }),
    [push, dismiss, clear]
  );

  return (
    <NotificationContext.Provider value={api}>
      {children}

      {/* Viewport overlay: below 52px mobile header on small screens, bottom-right on desktop */}
      <section
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-3 top-[60px] z-[70] flex flex-col gap-2.5 sm:inset-x-auto sm:right-5 sm:top-5 sm:w-[368px] lg:bottom-6 lg:right-6 lg:top-auto"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </section>
    </NotificationContext.Provider>
  );
};
