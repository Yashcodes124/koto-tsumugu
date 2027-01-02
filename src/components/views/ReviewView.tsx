import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  History,
  Layers,
  PlusCircle,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  FsrsUserSettings,
  JlptTrack,
  LearnerProgress,
  ReviewContentType,
  ReviewRatingInt,
} from '../../types/adventure';
import { getReviewDeck } from '../../utils/progression';
import type { ReviewSubmissionOutcome } from '../../services/progressRepository';
import {
  computeFsrsStatistics,
  DEFAULT_DESIRED_RETENTION,
  formatFsrsInterval,
  FSRS_RATING_OPTIONS,
  FSRS_STATE_LABELS,
  getCardRetrievability,
  MAX_REVIEW_HISTORY_ENTRIES,
  previewFsrsRatings,
  sanitizeFsrsSettings,
} from '../../utils/fsrsEngine';
import { getCatalogItem } from '../../utils/reviewCatalog';
import { playFeedbackTone, speakJapanese } from '../../utils/audio';
import { CharacterSpeechCard } from '../character/CompanionAvatar';
import { AnimatedProgressBar, EASE_OUT_EXPO } from '../ui/AdventureMotion';
import { useNotify } from '../ui/NotificationProvider';

interface ReviewViewProps {
  progress: LearnerProgress;
  initialDomainFilter?: 'all' | ReviewContentType;
  onRecordReview: (
    itemId: string,
    rating: ReviewRatingInt
  ) => Promise<ReviewSubmissionOutcome>;
  onUpdateFsrsSettings: (settings: Partial<FsrsUserSettings>) => void;
  onEnrollDomain: (
    contentType: ReviewContentType | 'all',
    track: JlptTrack | 'All',
    count?: number
  ) => number;
  onGoToJourney: () => void;
}

type QueueFilter = 'due' | 'overdue' | 'all';
type DomainFilter = 'all' | ReviewContentType;

const DOMAIN_LABELS: Record<DomainFilter, string> = {
  all: 'All Domains',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  kanji: 'Kanji',
  kana: 'Kana',
  lesson: 'Lesson',
};

const RETENTION_PRESETS = [
  { value: 0.85, label: '85%', note: 'Relaxed' },
  { value: 0.9, label: '90%', note: 'Balanced' },
  { value: 0.95, label: '95%', note: 'Intensive' },
];

const RATING_XP: Record<ReviewRatingInt, number> = {
  1: 4,
  2: 8,
  3: 10,
  4: 12,
};

export const ReviewView: React.FC<ReviewViewProps> = ({
  progress,
  initialDomainFilter = 'all',
  onRecordReview,
  onUpdateFsrsSettings,
  onEnrollDomain,
  onGoToJourney,
}) => {
  const notify = useNotify();
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('due');
  const [domainFilter, setDomainFilter] = useState<DomainFilter>(initialDomainFilter);
  const [enrollTrack, setEnrollTrack] = useState<JlptTrack | 'All'>('All');
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);
  const [enrollMessage, setEnrollMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    setDomainFilter(initialDomainFilter);
    setCardIndex(0);
    setRevealed(false);
    setSubmitError(null);
  }, [initialDomainFilter]);

  const now = new Date();
  const fsrsSettings = sanitizeFsrsSettings(progress.fsrsSettings);
  const fullDeck = useMemo(
    () => getReviewDeck(progress, now),
    // Recompute when reviewEntries, completedLessons, or retention settings change
    [progress.reviewEntries, progress.completedLessons, progress.fsrsSettings]
  );

  const stats = useMemo(
    () =>
      computeFsrsStatistics(
        fullDeck.map((item) => item.entry),
        progress.reviewHistory ?? [],
        now,
        undefined,
        fsrsSettings.dailyNewCardLimit
      ),
    [fullDeck, progress.reviewHistory, fsrsSettings.dailyNewCardLimit]
  );

  const domainScopedDeck = useMemo(
    () =>
      domainFilter === 'all'
        ? fullDeck
        : fullDeck.filter((item) => item.catalog.contentType === domainFilter),
    [fullDeck, domainFilter]
  );

  const filteredDeck = useMemo(() => {
    if (queueFilter === 'overdue') {
      return domainScopedDeck.filter((d) => d.scheduleBucket === 'overdue');
    }
    if (queueFilter === 'due') {
      return domainScopedDeck.filter((d) => d.isDueForSession);
    }
    return domainScopedDeck;
  }, [domainScopedDeck, queueFilter]);

  const activeCard =
    filteredDeck.length > 0
      ? filteredDeck[cardIndex % filteredDeck.length]
      : null;

  const ratingPreviews = useMemo(() => {
    if (!activeCard) return null;
    return previewFsrsRatings(activeCard.entry, fsrsSettings, new Date());
  }, [activeCard, fsrsSettings]);

  const activeRetrievability = activeCard
    ? getCardRetrievability(activeCard.entry, fsrsSettings, new Date())
    : null;

  const sessionDueCount = stats.dueNowCount + stats.newCount;

  const handleGrade = async (rating: ReviewRatingInt) => {
    if (!activeCard || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const outcome = await onRecordReview(activeCard.seed.id, rating);
      if (outcome.ok) {
        playFeedbackTone(rating === 1 ? 'encourage' : 'correct');
        setSessionReviewedCount((c) => c + 1);
        setRevealed(false);
        setEnrollMessage(null);
        setCardIndex((prev) => (queueFilter === 'all' ? prev + 1 : 0));
      } else if (!outcome.duplicate) {
        setSubmitError(
          outcome.error ??
            'Could not save this review right now. Please try again after syncing.'
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleEnrollBatch = (targetDomain: DomainFilter) => {
    const domainToAdd: ReviewContentType =
      targetDomain === 'all' ? 'vocabulary' : targetDomain;
    const added = onEnrollDomain(domainToAdd, enrollTrack, 5);
    const label = DOMAIN_LABELS[domainToAdd];
    const trackNote = enrollTrack === 'All' ? '' : ` (${enrollTrack})`;
    if (added > 0) {
      const msg = `Added ${added} new ${label}${trackNote} card${added === 1 ? '' : 's'} into your FSRS review queue.`;
      setEnrollMessage(msg);
      notify.success(`Added ${added} review card${added === 1 ? '' : 's'}`, {
        id: 'review-enroll',
        message: `${label}${trackNote} cards are ready for recall.`,
      });
      if (domainFilter !== 'all' && domainFilter !== domainToAdd) {
        setDomainFilter(domainToAdd);
      }
      setQueueFilter('due');
      setCardIndex(0);
    } else {
      const msg = `All available ${label}${trackNote} items are already enrolled in your review deck.`;
      setEnrollMessage(msg);
      notify.info('Already enrolled', {
        id: 'review-enroll',
        message: msg,
        durationMs: 3200,
      });
    }
  };

  const maxWorkloadCount = Math.max(
    1,
    ...stats.upcomingWorkload.map((day) => day.count)
  );

  const recentHistory = (progress.reviewHistory ?? []).slice(0, 8);
  const attentionCards = fullDeck.filter((item) =>
    stats.attentionItemIds.includes(item.seed.id)
  );

  const mochiMessage =
    stats.overdueCount > 0
      ? `You have ${stats.overdueCount} overdue and ${stats.dueNowCount - stats.overdueCount + stats.newCount} due or new card${sessionDueCount === 1 ? '' : 's'}. FSRS keeps every interval tuned to your ${Math.round(fsrsSettings.desiredRetention * 100)}% retention goal!`
      : sessionDueCount > 0
        ? `${stats.dueNowCount} due and ${stats.newCount} new card${stats.newCount === 1 ? '' : 's'} are waiting. Honest ratings (Again, Hard, Good, Easy) help FSRS schedule the ideal next review.`
        : 'All due FSRS reviews are complete! Enroll more Vocabulary, Grammar, Kanji, or Kana cards below or continue on the Japan map.';

  return (
    <div className="space-y-6">
      {/* Header & Queue Filter Controls */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold text-[#E5484D]">
            FSRS Spaced Repetition · Multi-Domain Memory Sanctuary
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
            Review Sanctuary
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Desired Retention Configurator */}
          <div
            className="flex items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-white px-2.5 py-1"
            role="group"
            aria-label="Target retention setting"
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-[#64748B]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#475569]">
              Target Retention:
            </span>
            {RETENTION_PRESETS.map((preset) => {
              const active =
                Math.abs(fsrsSettings.desiredRetention - preset.value) < 0.015;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onUpdateFsrsSettings({ desiredRetention: preset.value });
                    notify.info('Retention target updated', {
                      id: 'fsrs-retention',
                      message: `FSRS intervals tuned to ${preset.label} (${preset.note}).`,
                      durationMs: 2800,
                    });
                  }}
                  className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#172033] text-white'
                      : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#172033]'
                  }`}
                  title={`${preset.label} (${preset.note})`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Queue Tabs */}
          <div className="flex items-center gap-1 rounded-xl border border-[#DCE4F0] bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setQueueFilter('due');
                setCardIndex(0);
                setRevealed(false);
                setSubmitError(null);
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                queueFilter === 'due'
                  ? 'bg-[#E5484D] text-white'
                  : 'text-[#475569] hover:text-[#172033]'
              }`}
            >
              Due &amp; New ({sessionDueCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setQueueFilter('overdue');
                setCardIndex(0);
                setRevealed(false);
                setSubmitError(null);
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                queueFilter === 'overdue'
                  ? 'bg-[#D97706] text-white'
                  : 'text-[#475569] hover:text-[#172033]'
              }`}
            >
              Overdue ({stats.overdueCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setQueueFilter('all');
                setCardIndex(0);
                setRevealed(false);
                setSubmitError(null);
              }}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                queueFilter === 'all'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569] hover:text-[#172033]'
              }`}
            >
              All Enrolled ({fullDeck.length})
            </button>
          </div>
        </div>
      </div>

      {/* Live Queue Summary Metrics Strip */}
      <section
        aria-label="Review queue summary"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Due Today</span>
            <CalendarClock className="h-3.5 w-3.5 text-[#E5484D]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {stats.dueTodayCount}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {stats.dueNowCount} ready now
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>New Cards</span>
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {stats.newCount}
          </p>
          <p className="text-[11px] text-[#64748B]">Unseen in deck</p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Overdue</span>
            <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {stats.overdueCount}
          </p>
          <p className="text-[11px] text-[#64748B]">Priority catch-up</p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Reviewed Today</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {stats.completedTodayCount}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {stats.totalLoggedReviews} total logged
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Streak</span>
            <Flame className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {progress.streakDays}d
          </p>
          <p className="text-[11px] text-[#64748B]">Daily habit</p>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Est. Time</span>
            <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#172033]">
            {stats.estimatedMinutes}m
          </p>
          <p className="text-[11px] text-[#64748B]">Current session</p>
        </div>
      </section>

      <CharacterSpeechCard
        characterId="mochi"
        mood={sessionDueCount === 0 ? 'celebrating' : 'happy'}
        message={mochiMessage}
        compact
      />

      {/* Domain Filter & Multi-Domain Card Enrollment Bar */}
      <section
        aria-label="Study domains and card enrollment"
        className="rounded-2xl border border-[#DCE4F0] bg-white p-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#475569]">
              <Layers className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              Domain:
            </span>
            {(['all', 'vocabulary', 'grammar', 'kanji', 'kana'] as DomainFilter[]).map(
              (domain) => {
                const count =
                  domain === 'all'
                    ? fullDeck.length
                    : fullDeck.filter((i) => i.catalog.contentType === domain).length;
                const active = domainFilter === domain;
                return (
                  <button
                    key={domain}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDomainFilter(domain);
                      setCardIndex(0);
                      setRevealed(false);
                      setSubmitError(null);
                    }}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F8FAFD] text-[#475569] hover:bg-[#EFF6FF] hover:text-[#172033]'
                    }`}
                  >
                    {DOMAIN_LABELS[domain]} ({count})
                  </button>
                );
              }
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="fsrs-enroll-track">
              JLPT Level to enroll
            </label>
            <select
              id="fsrs-enroll-track"
              value={enrollTrack}
              onChange={(e) => setEnrollTrack(e.target.value as JlptTrack | 'All')}
              className="min-h-[36px] rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-2.5 text-xs font-semibold text-[#172033]"
            >
              <option value="All">All Tracks</option>
              <option value="Foundation">Foundation</option>
              <option value="N5">JLPT N5</option>
              <option value="N4">JLPT N4</option>
              <option value="N3">JLPT N3</option>
            </select>

            <button
              type="button"
              onClick={() => handleEnrollBatch(domainFilter)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE]"
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Add 5{' '}
                {domainFilter === 'all'
                  ? 'Vocabulary'
                  : DOMAIN_LABELS[domainFilter]}{' '}
                Cards
              </span>
            </button>
          </div>
        </div>

        {enrollMessage ? (
          <p className="mt-2.5 text-xs font-semibold text-[#16A34A]">
            {enrollMessage}
          </p>
        ) : null}
      </section>

      {/* Interactive FSRS Recall Card Stage */}
      {activeCard && ratingPreviews ? (
        <section
          aria-label="Active review card"
          className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 font-bold capitalize text-[#172033]">
                {activeCard.catalog.contentType}
              </span>
              <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-bold text-[#1D4ED8]">
                {activeCard.catalog.jlptLevel}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 font-bold ${
                  activeCard.scheduleBucket === 'overdue'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : activeCard.entry.fsrs?.state === 3
                      ? 'bg-[#FFE4E6] text-[#BE123C]'
                      : 'bg-[#ECFDF3] text-[#15803D]'
                }`}
              >
                {activeCard.scheduleBucket === 'overdue'
                  ? 'Overdue'
                  : FSRS_STATE_LABELS[activeCard.entry.fsrs?.state ?? 0]}
              </span>
              {activeCard.entry.fsrs && activeCard.entry.fsrs.reps > 0 ? (
                <span className="font-mono text-[11px] text-[#475569]">
                  Stability {activeCard.entry.fsrs.stability.toFixed(1)}d · Diff{' '}
                  {activeCard.entry.fsrs.difficulty.toFixed(1)}
                  {activeRetrievability !== null
                    ? ` · Recall ${Math.round(activeRetrievability * 100)}%`
                    : ''}
                </span>
              ) : null}
            </div>

            <span className="font-mono font-semibold tabular-nums text-[#2563EB]">
              {sessionReviewedCount} reviewed this session · {filteredDeck.length} in queue
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard.seed.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="mt-6 flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] px-6 py-10 text-center"
            >
              <p className="font-sans text-4xl font-bold tracking-wide text-[#172033] sm:text-5xl">
                {activeCard.seed.japanese}
              </p>

              <button
                type="button"
                onClick={() => speakJapanese(activeCard.catalog.audioText)}
                className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCE4F0] bg-white px-4 py-2 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Hear Pronunciation</span>
              </button>

              {revealed ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 w-full max-w-lg space-y-2 border-t border-[#DCE4F0] pt-5"
                >
                  {activeCard.catalog.reading ? (
                    <p className="font-sans text-sm font-semibold text-[#475569]">
                      {activeCard.catalog.reading}
                    </p>
                  ) : null}
                  <p className="font-mono text-sm font-semibold text-[#2563EB]">
                    {activeCard.seed.romaji}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#172033]">
                    {activeCard.seed.english}
                  </p>
                  <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-left">
                    <p className="font-sans text-sm font-bold text-[#172033]">
                      {activeCard.seed.exampleSentence}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {activeCard.seed.exampleEnglish}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playFeedbackTone('tap');
                    setRevealed(true);
                  }}
                  className="btn-tactile-indigo mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Reveal Meaning &amp; Example</span>
                </button>
              )}
            </motion.div>
          </AnimatePresence>

          {revealed ? (
            <div className="mt-6">
              <p className="mb-2.5 text-center text-xs font-semibold text-[#64748B]">
                {submitting
                  ? 'Saving review…'
                  : 'Rate your recall — FSRS schedules your next review automatically:'}
              </p>
              {submitError ? (
                <div
                  role="alert"
                  className="mb-3 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#9F1239]"
                >
                  {submitError}
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FSRS_RATING_OPTIONS.map((opt) => {
                  const preview = ratingPreviews[opt.rating];
                  const styleClass =
                    opt.rating === 1
                      ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FFE4E6]'
                      : opt.rating === 2
                        ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]'
                        : opt.rating === 3
                          ? 'border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]'
                          : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]';

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={submitting}
                      aria-busy={submitting}
                      onClick={() => void handleGrade(opt.rating)}
                      className={`flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styleClass}`}
                    >
                      <span className="flex items-center gap-1.5 font-display text-sm font-extrabold">
                        {opt.rating === 1 ? (
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : opt.rating === 4 ? (
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : null}
                        <span>{opt.label}</span>
                      </span>
                      <span className="mt-0.5 font-mono text-xs font-bold">
                        {preview.intervalLabel}
                      </span>
                      <span className="mt-0.5 text-[10px] opacity-80">
                        +{RATING_XP[opt.rating]} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="rounded-3xl border-2 border-[#BBF7D0] bg-white p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#16A34A]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-extrabold text-[#172033]">
            {queueFilter === 'overdue'
              ? 'No Overdue Cards!'
              : 'Your Due Queue Is Clear!'}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Complete lessons on the Japan map, enroll more Vocabulary/Grammar/Kanji/Kana cards, or browse all enrolled items.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => handleEnrollBatch(domainFilter)}
              className="btn-tactile-indigo inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Enroll 5 More Cards</span>
            </button>
            <button
              type="button"
              onClick={onGoToJourney}
              className="btn-tactile-torii inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
            >
              Explore Learning Journey
            </button>
            <button
              type="button"
              onClick={() => setQueueFilter('all')}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-5 py-2.5 font-display text-sm font-bold text-[#172033]"
            >
              Browse All Enrolled Cards
            </button>
          </div>
        </section>
      )}

      {/* Honest Statistics & Upcoming 7-Day Workload */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-label="Memory statistics and upcoming workload"
          className="rounded-3xl border border-[#DCE4F0] bg-white p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#172033]">
                Memory Performance &amp; Workload
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#64748B]">
              Target {Math.round(fsrsSettings.desiredRetention * 100)}%
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#EDF2F9] bg-[#F8FAFD] p-3.5">
              <p className="text-[11px] font-semibold text-[#64748B]">
                Retention Rate
              </p>
              <p className="mt-1 font-display text-xl font-extrabold tabular-nums text-[#172033]">
                {stats.retentionPercent !== null
                  ? `${stats.retentionPercent}%`
                  : '—'}
              </p>
              <p className="text-[11px] text-[#64748B]">
                {stats.totalLoggedReviews > 0
                  ? `${stats.totalLoggedReviews} real review${stats.totalLoggedReviews === 1 ? '' : 's'}`
                  : 'No reviews logged yet'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#EDF2F9] bg-[#F8FAFD] p-3.5">
              <p className="text-[11px] font-semibold text-[#64748B]">
                Cards Mastered
              </p>
              <p className="mt-1 font-display text-xl font-extrabold tabular-nums text-[#16A34A]">
                {stats.masteredCount}
              </p>
              <p className="text-[11px] text-[#64748B]">Stability ≥ 21 days</p>
            </div>

            <div className="rounded-2xl border border-[#EDF2F9] bg-[#F8FAFD] p-3.5">
              <p className="text-[11px] font-semibold text-[#64748B]">
                Needs Attention
              </p>
              <p className="mt-1 font-display text-xl font-extrabold tabular-nums text-[#D97706]">
                {stats.attentionCount}
              </p>
              <p className="text-[11px] text-[#64748B]">
                Lapses / hard / overdue
              </p>
            </div>
          </div>

          {/* Upcoming 7-day forecast */}
          <div className="mt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Upcoming 7-Day Scheduled Workload
            </h3>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {stats.upcomingWorkload.map((day) => {
                const heightPercent =
                  day.count > 0
                    ? Math.max(18, Math.round((day.count / maxWorkloadCount) * 100))
                    : 6;
                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span className="font-mono text-[11px] font-bold tabular-nums text-[#172033]">
                      {day.count}
                    </span>
                    <div className="flex h-20 w-full items-end rounded-lg bg-[#F1F5F9] p-1">
                      <div
                        className={`w-full rounded-md transition-all ${
                          day.count > 0 ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-[#64748B]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {attentionCards.length > 0 ? (
            <div className="mt-5 border-t border-[#EDF2F9] pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Cards Requiring Attention
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {attentionCards.slice(0, 6).map((item) => (
                  <span
                    key={item.seed.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#92400E]"
                  >
                    <span>{item.seed.japanese}</span>
                    <span className="font-mono text-[10px] opacity-80">
                      {item.entry.fsrs?.lapses ?? 0} lapses
                    </span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* Right: Real Review History Feed */}
        <section
          aria-label="Recent review history"
          className="rounded-3xl border border-[#DCE4F0] bg-white p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-[#E5484D]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#172033]">
                Review History
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#64748B]">
              Recent logs
            </span>
          </div>

          {progress.reviewHistoryTruncated ? (
            <p className="mt-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-[11px] font-semibold text-[#92400E]">
              Showing latest {MAX_REVIEW_HISTORY_ENTRIES.toLocaleString()} logs (older history truncated)
            </p>
          ) : null}

          {recentHistory.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#DCE4F0] bg-[#F8FAFD] p-6 text-center">
              <BookOpen
                className="mx-auto h-7 w-7 text-[#94A3B8]"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold text-[#475569]">
                No reviews logged yet
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Reveal a card above and pick Again, Hard, Good, or Easy to start tracking real retention history.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#EDF2F9]">
              {recentHistory.map((log, idx) => {
                const catalog = getCatalogItem(log.itemId);
                const ratingMeta =
                  FSRS_RATING_OPTIONS.find((r) => r.rating === log.rating) ??
                  FSRS_RATING_OPTIONS[2];
                const badgeClass =
                  log.rating === 1
                    ? 'bg-[#FFE4E6] text-[#BE123C]'
                    : log.rating === 2
                      ? 'bg-[#FEF3C7] text-[#B45309]'
                      : log.rating === 3
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#DBEAFE] text-[#1D4ED8]';

                return (
                  <div
                    key={`${log.itemId}-${log.reviewedAt}-${idx}`}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-bold text-[#172033]">
                        {catalog?.japanese ?? log.itemId}{' '}
                        <span className="font-normal text-xs text-[#64748B]">
                          {catalog ? `— ${catalog.english}` : ''}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {new Date(log.reviewedAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${badgeClass}`}
                    >
                      {ratingMeta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Enrolled FSRS Card Inventory */}
      <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#172033]">
            FSRS Memory Deck ({domainScopedDeck.length})
          </h2>
          <span className="text-xs text-[#64748B]">
            Showing {DOMAIN_LABELS[domainFilter]} · Retention{' '}
            {Math.round(
              (fsrsSettings.desiredRetention || DEFAULT_DESIRED_RETENTION) * 100
            )}
            %
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#EDF2F9]">
          {domainScopedDeck.slice(0, 40).map(({ seed, catalog, entry, scheduleBucket }) => {
            const fsrs = entry.fsrs;
            const dueLabel =
              scheduleBucket === 'new'
                ? 'New card'
                : scheduleBucket === 'overdue'
                  ? 'Overdue'
                  : scheduleBucket === 'due_now'
                    ? 'Due now'
                    : scheduleBucket === 'due_later_today'
                      ? 'Due today'
                      : fsrs?.due
                        ? `Next in ${formatFsrsInterval(new Date(fsrs.due), now, fsrs.scheduled_days)}`
                        : 'Scheduled';

            return (
              <div
                key={seed.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-sans text-lg font-bold text-[#172033]">
                      {seed.japanese}
                    </span>
                    <span className="font-mono text-xs text-[#2563EB]">
                      {seed.romaji}
                    </span>
                    <span className="text-sm text-[#475569]">— {seed.english}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    <span className="capitalize">{catalog.contentType}</span> ·{' '}
                    {catalog.jlptLevel} ·{' '}
                    {FSRS_STATE_LABELS[fsrs?.state ?? 0]} · {dueLabel}
                    {fsrs && fsrs.reps > 0
                      ? ` · ${fsrs.reps} rep${fsrs.reps === 1 ? '' : 's'} · S ${fsrs.stability.toFixed(1)}d`
                      : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-24">
                    <AnimatedProgressBar
                      value={entry.strength}
                      max={5}
                      heightClass="h-2"
                      colorClass={
                        entry.strength >= 4
                          ? 'bg-[#16A34A]'
                          : entry.strength >= 2
                            ? 'bg-[#2563EB]'
                            : 'bg-[#F59E0B]'
                      }
                      label={`Memory strength for ${seed.romaji}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(catalog.audioText)}
                    aria-label={`Play audio for ${seed.romaji}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE4F0] text-[#2563EB] hover:bg-[#EFF6FF]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
