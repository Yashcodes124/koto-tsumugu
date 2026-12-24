import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type {
  AppTab,
  FsrsUserSettings,
  JlptTrack,
  LearnerProgress,
  LessonDefinition,
  PracticeCategory,
  ReviewContentType,
  ReviewProgressEntry,
  ReviewRatingInt,
} from './types/adventure';
import type { JlptMockRecord, SkillDomain } from './types/curriculum';
import type {
  AuthCallbackNotice,
  AuthModalMode,
  AuthNoticeAction,
  AuthUserSummary,
  MigrationChoice,
  PendingMigrationState,
  SyncStatus,
} from './types/auth';
import {
  clearGuestLocalProgress,
  clearUserCache,
  guestProgressRepository,
  loadProgressSync,
  loadUserCacheSync,
  reconcileAuthenticatedProgress,
  RepositoryError,
  resolveAuthenticatedOfflineFallback,
  ReviewSubmissionGuard,
  type ReviewSubmissionOutcome,
  saveUserCacheSync,
  SupabaseProgressRepository,
} from './services/progressRepository';
import {
  fetchOrEnsureUserProfile,
  getCurrentSession,
  processAuthCallback,
  signOutAccount,
  subscribeToAuthChanges,
  updateUserProfile,
} from './services/authService';
import {
  createInitialProgress,
  enrollDomainItems,
  getReviewDeck,
  recordJlptMockResult,
  recordKanjiAssessmentResult,
  recordKanjiStudyAttempt,
  recordLessonCompletion,
  recordListeningClipAnswer,
  recordPracticeReward,
  recordReadingQuestionAnswer,
  recordReviewResult,
  recordSkillAttempt,
  recordSpeakingCompletion,
  recordWritingCompletion,
  setDailyKanjiTarget,
  toggleKanaMastery,
  updateFsrsSettings,
  updateWritingChecklist,
  updateWritingDraft,
} from './utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
} from './utils/progressMigration';
import { AppShell } from './components/layout/AppShell';
import { EASE_OUT_EXPO } from './components/ui/AdventureMotion';
import { HomeView } from './components/views/HomeView';
import { JourneyMapView } from './components/views/JourneyMapView';
import { KanjiCenterView } from './components/views/KanjiCenterView';
import { PracticeView } from './components/views/PracticeView';
import { SpeakingView } from './components/views/SpeakingView';
import { ReviewView } from './components/views/ReviewView';
import { CommunityLibraryView } from './components/views/CommunityLibraryView';
import { ProfileView } from './components/views/ProfileView';
import {
  LessonCompletionOutcome,
  LessonRunnerView,
} from './components/lesson/LessonRunnerView';
import { AuthModal } from './components/auth/AuthModal';
import { MigrationModal } from './components/auth/MigrationModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [progress, setProgress] = useState<LearnerProgress>(() =>
    loadProgressSync()
  );
  const [activeLesson, setActiveLesson] = useState<LessonDefinition | null>(
    null
  );
  const [practiceInitialCategory, setPracticeInitialCategory] =
    useState<PracticeCategory>('kana');
  const [reviewInitialDomain, setReviewInitialDomain] = useState<
    'all' | ReviewContentType
  >('all');

  // Supabase auth & cloud synchronization state
  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [authNotice, setAuthNotice] = useState<AuthCallbackNotice | null>(null);

  // Guest-to-account migration flow state
  const [pendingMigration, setPendingMigration] =
    useState<PendingMigrationState | null>(null);
  const [migrationBusy, setMigrationBusy] = useState(false);
  const [migrationError, setMigrationError] = useState<string | null>(null);

  // Guards against writing empty/guest state over cloud progress before hydration finishes
  const hydratedUserIdRef = useRef<string | null>(null);
  const cloudRepoRef = useRef<SupabaseProgressRepository | null>(null);
  const callbackHandledRef = useRef(false);
  const hydrationTokenRef = useRef(0);
  const reviewGuardRef = useRef(new ReviewSubmissionGuard());
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const handleRepositoryError = useCallback((err: unknown) => {
    if (err instanceof RepositoryError) {
      if (err.code === 'SESSION_EXPIRED' || err.code === 'UNAUTHORIZED') {
        hydratedUserIdRef.current = null;
        setSyncStatus('session_expired');
        setSyncError(err.message);
        return;
      }
      setSyncStatus('error');
      setSyncError(err.message);
      return;
    }
    setSyncStatus('offline');
    setSyncError(
      'Unable to reach the cloud right now. Your progress stays saved on this device.'
    );
  }, []);

  /**
   * Hydrates an authenticated user's profile and cloud progress safely.
   * Never overwrites cloud progress with empty initial state, and presents the
   * MigrationModal whenever meaningful guest local progress exists.
   */
  const hydrateAuthenticatedSession = useCallback(
    async (session: Session) => {
      const userId = session.user.id;
      const email = session.user.email ?? '';
      const metaName =
        typeof session.user.user_metadata?.display_name === 'string'
          ? session.user.user_metadata.display_name
          : undefined;

      // Avoid re-hydrating if already hydrated for this exact user
      if (hydratedUserIdRef.current === userId) return;

      const token = ++hydrationTokenRef.current;
      let resolvedDisplayName = metaName ?? 'Traveler';

      // Clear stale progress immediately when switching accounts so account B never sees account A's data
      if (
        (authUser && authUser.id !== userId) ||
        (hydratedUserIdRef.current && hydratedUserIdRef.current !== userId)
      ) {
        setProgress(createInitialProgress());
        setPendingMigration(null);
        setAuthUser(null);
        cloudRepoRef.current = null;
      }

      hydratedUserIdRef.current = null;
      setSyncStatus('loading');
      setSyncError(null);

      try {
        const profile = await fetchOrEnsureUserProfile(userId, email, metaName);
        if (hydrationTokenRef.current !== token) return;
        resolvedDisplayName = profile.displayName;

        const repo = new SupabaseProgressRepository(userId, profile.displayName);
        cloudRepoRef.current = repo;
        setAuthUser({ id: userId, email, profile });

        const cloudSnapshot = await repo.loadCloudSnapshot();
        if (hydrationTokenRef.current !== token) return;

        // Load ONLY this authenticated user's isolated offline cache (never guest data)
        const userCache = loadUserCacheSync(userId, profile.displayName);
        const localGuest = loadProgressSync();
        const guestHasData = hasMeaningfulProgress(localGuest);

        if (guestHasData) {
          const reconciledCloud =
            cloudSnapshot && userCache && hasMeaningfulProgress(userCache)
              ? mergeLearnerProgress(cloudSnapshot, userCache, profile.displayName)
              : (cloudSnapshot ?? (hasMeaningfulProgress(userCache) ? userCache : null));
          // Present explicit user choice before modifying either cloud or local data
          setPendingMigration({
            userId,
            userEmail: email,
            displayName: profile.displayName,
            localProgress: localGuest,
            cloudProgress: reconciledCloud,
          });
          setSyncStatus('loading');
          return;
        }

        const reconciled = reconcileAuthenticatedProgress({
          displayName: profile.displayName,
          cloudSnapshot,
          cachedProgress: userCache,
        });

        setProgress(reconciled.progress);
        saveUserCacheSync(userId, reconciled.progress);
        hydratedUserIdRef.current = userId;

        if (reconciled.shouldSyncCloud) {
          setSyncStatus('syncing');
          try {
            await repo.save(reconciled.progress);
            if (hydrationTokenRef.current !== token) return;
            saveUserCacheSync(userId, reconciled.progress);
            setSyncStatus('synced');
          } catch (syncErr) {
            if (hydrationTokenRef.current !== token) return;
            handleRepositoryError(syncErr);
          }
        } else {
          setSyncStatus('synced');
        }
      } catch (err) {
        if (hydrationTokenRef.current !== token) return;
        if (
          err instanceof RepositoryError &&
          (err.code === 'SESSION_EXPIRED' || err.code === 'UNAUTHORIZED')
        ) {
          hydratedUserIdRef.current = null;
          setProgress(createInitialProgress());
          handleRepositoryError(err);
          return;
        }

        // Cloud load failed (e.g. offline/network error): recover ONLY this user's isolated cache
        const offlineCache = resolveAuthenticatedOfflineFallback(
          userId,
          resolvedDisplayName
        );
        if (offlineCache) {
          if (!cloudRepoRef.current) {
            cloudRepoRef.current = new SupabaseProgressRepository(
              userId,
              resolvedDisplayName
            );
          }
          setProgress(offlineCache);
          hydratedUserIdRef.current = userId;
        }
        handleRepositoryError(err);
      }
    },
    [authUser, handleRepositoryError]
  );

  // Process incoming auth callback URLs, restore Supabase session, & subscribe to auth state changes
  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      if (typeof window !== 'undefined' && !callbackHandledRef.current) {
        callbackHandledRef.current = true;
        const callbackOutcome = await processAuthCallback(window.location);
        if (!active) return;

        if (callbackOutcome.cleanUrl) {
          window.history.replaceState(
            {},
            document.title,
            callbackOutcome.cleanUrl
          );
        }

        if (callbackOutcome.notice) {
          setAuthNotice(callbackOutcome.notice);
        }

        if (callbackOutcome.openModalMode) {
          setAuthModalMode(callbackOutcome.openModalMode);
          setAuthModalOpen(true);
        }

        if (callbackOutcome.session) {
          void hydrateAuthenticatedSession(callbackOutcome.session);
          return;
        }
      }

      const session = await getCurrentSession();
      if (!active) return;
      if (session) {
        void hydrateAuthenticatedSession(session);
      }
    };

    void initializeAuth();

    const unsubscribe = subscribeToAuthChanges((event, session) => {
      if (!active) return;

      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalMode('update_password');
        setAuthModalOpen(true);
        setAuthNotice((prev) =>
          prev ?? {
            tone: 'info',
            title: 'Choose a new password',
            message:
              'Your recovery link was verified. Set a new password to secure your KOTO account.',
            action: 'open_update_password',
            actionLabel: 'Set New Password',
          }
        );
        if (session && hydratedUserIdRef.current !== session.user.id) {
          void hydrateAuthenticatedSession(session);
        }
        return;
      }

      if (event === 'SIGNED_OUT' || !session) {
        hydrationTokenRef.current += 1;
        hydratedUserIdRef.current = null;
        cloudRepoRef.current = null;
        setAuthUser(null);
        setPendingMigration(null);
        setSyncError(null);
        setSyncStatus('local');
        setProgress(loadProgressSync());
        return;
      }

      if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED' ||
        event === 'INITIAL_SESSION'
      ) {
        if (hydratedUserIdRef.current !== session.user.id) {
          void hydrateAuthenticatedSession(session);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateAuthenticatedSession]);

  const collectChangedReviewEntries = (
    prev: LearnerProgress,
    next: LearnerProgress
  ): ReviewProgressEntry[] => {
    const changed: ReviewProgressEntry[] = [];
    for (const [id, entry] of Object.entries(next.reviewEntries)) {
      if (prev.reviewEntries[id] !== entry) {
        changed.push(entry);
      }
    }
    return changed;
  };

  /**
   * Persists a progress update to either localStorage (guest) or Supabase
   * (authenticated & hydrated), keeping UI responsive while surfacing any
   * sync error or expired session non-destructively.
   *
   * - Ordinary progress updates save ONLY `learner_progress` (plus any newly
   *   enrolled/modified `review_cards` rows) — never bulk-upserting every card.
   * - Review actions run the atomic `record_review_attempt` RPC first (updating
   *   `review_cards` + inserting 1 `review_logs` row), then update the snapshot.
   * - Authenticated offline fallbacks write strictly to a user-scoped cache key,
   *   never to `GUEST_STORAGE_KEY`.
   */
  const persistProgressUpdate = useCallback(
    async (
      nextProgress: LearnerProgress,
      options?: {
        reviewLog?: { itemId: string; rating: ReviewRatingInt };
        changedCards?: ReviewProgressEntry[];
        fullSync?: boolean;
      }
    ) => {
      if (
        authUser &&
        cloudRepoRef.current &&
        hydratedUserIdRef.current === authUser.id
      ) {
        setSyncStatus('syncing');
        setSyncError(null);
        try {
          if (options?.fullSync) {
            await cloudRepoRef.current.save(nextProgress);
          } else if (
            options?.reviewLog &&
            nextProgress.reviewEntries[options.reviewLog.itemId]
          ) {
            // Atomic RPC updates review_cards + inserts 1 review_logs row exactly once
            await cloudRepoRef.current.recordReviewLog(
              options.reviewLog.itemId,
              options.reviewLog.rating,
              nextProgress.reviewEntries[options.reviewLog.itemId]
            );
            // Update snapshot without re-upserting review_cards
            await cloudRepoRef.current.saveSnapshot(nextProgress);
          } else {
            await cloudRepoRef.current.saveSnapshot(nextProgress);
            if (options?.changedCards && options.changedCards.length > 0) {
              await cloudRepoRef.current.upsertReviewCards(options.changedCards);
            }
          }
          saveUserCacheSync(authUser.id, nextProgress);
          setSyncStatus('synced');
        } catch (err) {
          // Isolate failed cloud writes under the authenticated user's own cache key
          saveUserCacheSync(authUser.id, nextProgress);
          handleRepositoryError(err);
        }
      } else if (!authUser) {
        await guestProgressRepository.save(nextProgress);
      }
    },
    [authUser, handleRepositoryError]
  );

  // Resolve guest-to-cloud migration choice safely: save cloud BEFORE clearing local guest storage
  const handleResolveMigration = async (choice: MigrationChoice) => {
    if (!pendingMigration || !cloudRepoRef.current) return;
    setMigrationBusy(true);
    setMigrationError(null);

    try {
      let chosenProgress: LearnerProgress;

      if (choice === 'merge' && pendingMigration.cloudProgress) {
        chosenProgress = mergeLearnerProgress(
          pendingMigration.cloudProgress,
          pendingMigration.localProgress,
          pendingMigration.displayName
        );
        await cloudRepoRef.current.save(chosenProgress);
      } else if (choice === 'use_cloud' && pendingMigration.cloudProgress) {
        chosenProgress = {
          ...pendingMigration.cloudProgress,
          learnerName: pendingMigration.displayName,
        };
      } else if (choice === 'migrate_guest') {
        chosenProgress = {
          ...pendingMigration.localProgress,
          learnerName: pendingMigration.displayName,
        };
        await cloudRepoRef.current.save(chosenProgress);
      } else {
        chosenProgress = createInitialProgress();
        chosenProgress.learnerName = pendingMigration.displayName;
        await cloudRepoRef.current.save(chosenProgress);
      }

      // Cloud save succeeded: now safe to clear local guest progress so another account never inherits it
      clearGuestLocalProgress();
      saveUserCacheSync(pendingMigration.userId, chosenProgress);
      setProgress(chosenProgress);
      hydratedUserIdRef.current = pendingMigration.userId;
      setPendingMigration(null);
      setSyncStatus('synced');
      setSyncError(null);
    } catch (err) {
      if (err instanceof RepositoryError) {
        setMigrationError(err.message);
      } else {
        setMigrationError(
          'Could not save to the cloud right now. Your guest progress has NOT been cleared—please try again.'
        );
      }
    } finally {
      setMigrationBusy(false);
    }
  };

  const dueReviewCount = getReviewDeck(progress).filter(
    (item) => item.isDueForSession
  ).length;

  const handleOpenAuthModal = (mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthNoticeAction = (action: AuthNoticeAction) => {
    if (action === 'open_login') {
      handleOpenAuthModal('login');
    } else if (action === 'open_register') {
      handleOpenAuthModal('register');
    } else if (action === 'open_reset') {
      handleOpenAuthModal('reset');
    } else if (action === 'open_update_password') {
      handleOpenAuthModal('update_password');
    }
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveLesson(null);
    if (tab === 'review') {
      setReviewInitialDomain('all');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenKanjiReview = () => {
    setActiveLesson(null);
    setReviewInitialDomain('kanji');
    setActiveTab('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLesson = (lesson: LessonDefinition) => {
    if (!lesson.isPlayable) return;
    setActiveLesson(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (
    lesson: LessonDefinition,
    correctCount: number,
    totalCount: number
  ): LessonCompletionOutcome => {
    const result = recordLessonCompletion(
      progress,
      lesson,
      correctCount,
      totalCount
    );
    const changedCards = collectChangedReviewEntries(progress, result.progress);
    setProgress(result.progress);
    void persistProgressUpdate(result.progress, { changedCards });
    return {
      xpEarned: result.xpEarned,
      accuracy: result.accuracy,
      newlyUnlockedLessonIds: result.newlyUnlockedLessonIds,
      newlyUnlockedAchievements: result.newlyUnlockedAchievements,
    };
  };

  const handleEarnPracticeXp = (
    xp: number,
    markComplete = false,
    questionId?: string,
    sessionId?: string
  ) => {
    const updated = recordPracticeReward(
      progress,
      xp,
      markComplete,
      questionId,
      undefined,
      sessionId
    ).progress;
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleCompleteSpeaking = (xp: number, scenarioId?: string) => {
    const res = recordSpeakingCompletion(progress, xp, scenarioId);
    if (!res.awarded) return;
    setProgress(res.progress);
    void persistProgressUpdate(res.progress);
  };

  const handleRecordReview = useCallback(
    async (
      itemId: string,
      rating: ReviewRatingInt
    ): Promise<ReviewSubmissionOutcome> => {
      return reviewGuardRef.current.run(itemId, async () => {
        const currentProgress = progressRef.current;
        const updated = recordReviewResult(currentProgress, itemId, rating);

        if (
          authUser &&
          cloudRepoRef.current &&
          hydratedUserIdRef.current === authUser.id
        ) {
          const updatedEntry = updated.reviewEntries[itemId];
          if (!updatedEntry) {
            return {
              ok: false,
              error: 'Unable to compute updated FSRS card state.',
            };
          }

          setSyncStatus('syncing');
          setSyncError(null);

          // Execute atomic RPC BEFORE committing local progress or advancing the card
          try {
            await cloudRepoRef.current.recordReviewLog(
              itemId,
              rating,
              updatedEntry
            );
          } catch (err) {
            handleRepositoryError(err);
            if (
              err instanceof RepositoryError &&
              (err.code === 'SESSION_EXPIRED' || err.code === 'UNAUTHORIZED')
            ) {
              return { ok: false, error: err.message };
            }
            return {
              ok: false,
              ambiguous: true,
              error:
                'Could not confirm whether this review was saved on the server. Please sync or refresh before retrying to avoid duplicate logs.',
            };
          }

          // RPC committed on the server: commit state and update isolated user cache
          progressRef.current = updated;
          setProgress(updated);
          saveUserCacheSync(authUser.id, updated);

          // Snapshot persistence runs separately so snapshot failure never triggers duplicate RPC retry
          try {
            await cloudRepoRef.current.saveSnapshot(updated);
            setSyncStatus('synced');
          } catch (err) {
            handleRepositoryError(err);
          }
          return { ok: true };
        }

        if (!authUser) {
          progressRef.current = updated;
          setProgress(updated);
          await guestProgressRepository.save(updated);
          return { ok: true };
        }

        return {
          ok: false,
          error:
            'Your account is still syncing. Please wait a moment before grading this card.',
        };
      });
    },
    [authUser, handleRepositoryError]
  );

  const handleUpdateFsrsSettings = (settings: Partial<FsrsUserSettings>) => {
    const updated = updateFsrsSettings(progress, settings);
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleEnrollReviewDomain = (
    contentType: ReviewContentType | 'all',
    track: JlptTrack | 'All',
    count = 5
  ): number => {
    const { progress: updated, addedCount } = enrollDomainItems(
      progress,
      contentType,
      track,
      count
    );
    if (addedCount > 0) {
      const changedCards = collectChangedReviewEntries(progress, updated);
      setProgress(updated);
      void persistProgressUpdate(updated, { changedCards });
    }
    return addedCount;
  };

  const handleRecordSkillAttempt = (
    domain: SkillDomain,
    isCorrect: boolean,
    xpDelta = 0
  ) => {
    const updated = recordSkillAttempt(
      progress,
      domain,
      isCorrect,
      xpDelta
    ).progress;
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleCompleteWriting = (promptId: string, xpDelta = 25) => {
    const res = recordWritingCompletion(progress, promptId, xpDelta);
    if (!res.awarded) return;
    setProgress(res.progress);
    void persistProgressUpdate(res.progress);
  };

  const handleUpdateWritingDraft = useCallback(
    (promptId: string, text: string) => {
      setProgress((prev) => {
        const updated = updateWritingDraft(prev, promptId, text);
        void persistProgressUpdate(updated);
        return updated;
      });
    },
    [persistProgressUpdate]
  );

  const handleToggleWritingChecklist = useCallback(
    (checkKey: string, checked: boolean) => {
      setProgress((prev) => {
        const updated = updateWritingChecklist(prev, checkKey, checked);
        void persistProgressUpdate(updated);
        return updated;
      });
    },
    [persistProgressUpdate]
  );

  const handleRecordReadingAnswer = (
    questionId: string,
    optionId: string,
    isCorrect: boolean,
    xpDelta = 0
  ) => {
    const res = recordReadingQuestionAnswer(
      progress,
      questionId,
      optionId,
      isCorrect,
      xpDelta
    );
    if (!res.recorded) return;
    setProgress(res.progress);
    void persistProgressUpdate(res.progress);
  };

  const handleRecordListeningAnswer = (
    clipId: string,
    optionId: string,
    isCorrect: boolean,
    xpDelta = 0
  ) => {
    const res = recordListeningClipAnswer(
      progress,
      clipId,
      optionId,
      isCorrect,
      xpDelta
    );
    if (!res.recorded) return;
    setProgress(res.progress);
    void persistProgressUpdate(res.progress);
  };

  const handleToggleKanaMastery = (kanaId: string) => {
    const updated = toggleKanaMastery(progress, kanaId).progress;
    const changedCards = collectChangedReviewEntries(progress, updated);
    setProgress(updated);
    void persistProgressUpdate(updated, { changedCards });
  };

  const handleCompleteJlptMock = (record: JlptMockRecord, xpDelta: number) => {
    const updated = recordJlptMockResult(progress, record, xpDelta).progress;
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleRecordKanjiAttempt = (
    kanjiId: string,
    isCorrect: boolean,
    options?: {
      traced?: boolean;
      xpDelta?: number;
      source?: 'study' | 'drill' | 'trace' | 'assessment';
    }
  ) => {
    const res = recordKanjiStudyAttempt(progress, kanjiId, isCorrect, options);
    if (!res.awarded) return;
    const changedCards = collectChangedReviewEntries(progress, res.progress);
    setProgress(res.progress);
    void persistProgressUpdate(res.progress, { changedCards });
  };

  const handleSetDailyKanjiTarget = (target: number) => {
    const updated = setDailyKanjiTarget(progress, target);
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleRecordKanjiAssessment = (
    level: 'N5' | 'N4' | 'N3',
    scorePercent: number,
    xpDelta = 45
  ) => {
    const updated = recordKanjiAssessmentResult(
      progress,
      level,
      scorePercent,
      xpDelta
    ).progress;
    setProgress(updated);
    void persistProgressUpdate(updated);
  };

  const handleOpenKanaStudio = () => {
    setPracticeInitialCategory('kana');
    handleSelectTab('practice');
  };

  const handleResetProgress = () => {
    setActiveLesson(null);
    if (
      authUser &&
      cloudRepoRef.current &&
      hydratedUserIdRef.current === authUser.id
    ) {
      setSyncStatus('syncing');
      void cloudRepoRef.current
        .reset()
        .then((fresh) => {
          clearUserCache(authUser.id);
          setProgress(fresh);
          setSyncStatus('synced');
        })
        .catch(handleRepositoryError);
    } else {
      void guestProgressRepository.reset().then((fresh) => {
        setProgress(fresh);
      });
    }
  };

  const handleSignOut = async () => {
    hydrationTokenRef.current += 1;
    await signOutAccount();
    hydratedUserIdRef.current = null;
    cloudRepoRef.current = null;
    setAuthUser(null);
    setPendingMigration(null);
    setSyncError(null);
    setSyncStatus('local');
    setActiveLesson(null);
    setProgress(loadProgressSync());
  };

  const handleUpdateDisplayName = async (
    displayName: string,
    preferredLevel: JlptTrack
  ) => {
    if (!authUser) {
      return { ok: false, error: 'Sign in to customize your cloud profile.' };
    }
    const res = await updateUserProfile(authUser.id, {
      displayName,
      preferredLevel,
    });
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error };
    }
    const updatedProfile = res.data;
    setAuthUser((prev) =>
      prev ? { ...prev, profile: updatedProfile } : prev
    );
    const updatedProgress: LearnerProgress = {
      ...progress,
      learnerName: updatedProfile.displayName,
    };
    setProgress(updatedProgress);
    void persistProgressUpdate(updatedProgress);
    return { ok: true };
  };

  const handleManualSync = async () => {
    if (!authUser || !cloudRepoRef.current) return;
    await persistProgressUpdate(progress, { fullSync: true });
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        progress={progress}
        dueReviewCount={dueReviewCount}
        authUser={authUser}
        syncStatus={syncStatus}
        syncError={syncError}
        authNotice={authNotice}
        onDismissAuthNotice={() => setAuthNotice(null)}
        onAuthNoticeAction={handleAuthNoticeAction}
        onOpenAuthModal={() => handleOpenAuthModal('login')}
      >
        <AnimatePresence mode="wait">
          {activeLesson ? (
            <motion.div
              key={`lesson-${activeLesson.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            >
              <LessonRunnerView
                lesson={activeLesson}
                onComplete={handleCompleteLesson}
                onExit={() => {
                  setActiveLesson(null);
                  setActiveTab('journey');
                }}
                onStartNextLesson={(next) => handleStartLesson(next)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            >
              {activeTab === 'home' ? (
                <HomeView
                  progress={progress}
                  dueReviewCount={dueReviewCount}
                  onStartLesson={handleStartLesson}
                  onNavigate={handleSelectTab}
                />
              ) : null}

              {activeTab === 'journey' ? (
                <JourneyMapView
                  progress={progress}
                  onStartLesson={handleStartLesson}
                  onOpenKanaStudio={handleOpenKanaStudio}
                />
              ) : null}

              {activeTab === 'kanji' ? (
                <KanjiCenterView
                  progress={progress}
                  onRecordKanjiAttempt={handleRecordKanjiAttempt}
                  onSetDailyTarget={handleSetDailyKanjiTarget}
                  onRecordAssessment={handleRecordKanjiAssessment}
                  onOpenKanjiReview={handleOpenKanjiReview}
                />
              ) : null}

              {activeTab === 'practice' ? (
                <PracticeView
                  progress={progress}
                  initialCategory={practiceInitialCategory}
                  onEarnPracticeXp={handleEarnPracticeXp}
                  onRecordSkillAttempt={handleRecordSkillAttempt}
                  onRecordReadingAnswer={handleRecordReadingAnswer}
                  onToggleKanaMastery={handleToggleKanaMastery}
                  onCompleteWriting={handleCompleteWriting}
                  onUpdateWritingDraft={handleUpdateWritingDraft}
                  onToggleWritingChecklist={handleToggleWritingChecklist}
                  onOpenKanjiCenter={() => handleSelectTab('kanji')}
                />
              ) : null}

              {activeTab === 'speaking' ? (
                <SpeakingView
                  progress={progress}
                  onCompleteSpeaking={handleCompleteSpeaking}
                  onRecordSkillAttempt={handleRecordSkillAttempt}
                  onRecordListeningAnswer={handleRecordListeningAnswer}
                />
              ) : null}

              {activeTab === 'review' ? (
                <ReviewView
                  progress={progress}
                  initialDomainFilter={reviewInitialDomain}
                  onRecordReview={handleRecordReview}
                  onUpdateFsrsSettings={handleUpdateFsrsSettings}
                  onEnrollDomain={handleEnrollReviewDomain}
                  onGoToJourney={() => handleSelectTab('journey')}
                />
              ) : null}

              {activeTab === 'library' ? (
                <CommunityLibraryView
                  authUser={
                    authUser
                      ? {
                          id: authUser.id,
                          email: authUser.email,
                          displayName: authUser.profile.displayName,
                        }
                      : null
                  }
                  onOpenAuthModal={() => handleOpenAuthModal('login')}
                />
              ) : null}

              {activeTab === 'profile' ? (
                <ProfileView
                  progress={progress}
                  authUser={authUser}
                  syncStatus={syncStatus}
                  onOpenAuthModal={handleOpenAuthModal}
                  onSignOut={handleSignOut}
                  onUpdateDisplayName={handleUpdateDisplayName}
                  onManualSync={handleManualSync}
                  onResetProgress={handleResetProgress}
                  onCompleteJlptMock={handleCompleteJlptMock}
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </AppShell>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={() => setAuthNotice(null)}
        onPasswordUpdated={() =>
          setAuthNotice({
            tone: 'success',
            title: 'Password updated',
            message:
              'Your KOTO password has been changed. Your Japanese journey remains safely synced.',
          })
        }
      />

      <MigrationModal
        pending={pendingMigration}
        busy={migrationBusy}
        error={migrationError}
        onResolve={(choice) => void handleResolveMigration(choice)}
      />
    </MotionConfig>
  );
}
