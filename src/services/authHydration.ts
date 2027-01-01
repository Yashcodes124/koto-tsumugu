import type { Session } from '@supabase/supabase-js';
import type { LearnerProgress } from '../types/adventure';
import type {
  AuthUserSummary,
  PendingMigrationState,
  SyncStatus,
  UserProfileRecord,
} from '../types/auth';
import type {
  ProfileFetchResult,
  ProfileFetchStatus,
} from './authService';
import {
  RepositoryError,
  type AuthenticatedHydrationResult,
} from './progressRepository';

export interface AuthHydrationRepo {
  loadCloudSnapshot: () => Promise<LearnerProgress | null>;
  save: (progress: LearnerProgress) => Promise<void>;
}

export interface AuthHydrationDeps {
  fetchOrEnsureUserProfileResult?: (
    userId: string,
    email: string,
    metaName?: string
  ) => Promise<ProfileFetchResult>;
  /** @deprecated Prefer `fetchOrEnsureUserProfileResult` so profile fallback errors are surfaced. */
  fetchOrEnsureUserProfile?: (
    userId: string,
    email: string,
    metaName?: string
  ) => Promise<UserProfileRecord>;
  createRepo: (userId: string, displayName: string) => AuthHydrationRepo;
  loadUserCache: (userId: string, displayName: string) => LearnerProgress | null;
  saveUserCache: (userId: string, progress: LearnerProgress) => void;
  loadGuestProgress: () => LearnerProgress;
  hasMeaningfulProgress: (progress: LearnerProgress | null) => boolean;
  mergeProgress: (
    cloud: LearnerProgress,
    local: LearnerProgress,
    displayName: string
  ) => LearnerProgress;
  reconcileProgress: (options: {
    displayName: string;
    cloudSnapshot: LearnerProgress | null;
    cachedProgress: LearnerProgress | null;
  }) => AuthenticatedHydrationResult;
  resolveOfflineFallback: (
    userId: string,
    displayName: string
  ) => LearnerProgress | null;
  createFreshProgress: () => LearnerProgress;
  onSetProgress: (progress: LearnerProgress) => void;
  onSetAuthUser: (user: AuthUserSummary | null) => void;
  onSetPendingMigration: (pending: PendingMigrationState | null) => void;
  onSetSyncStatus: (status: SyncStatus) => void;
  onSetSyncError: (error: string | null) => void;
  onSetRepo: (repo: AuthHydrationRepo | null) => void;
  onRepositoryError: (err: unknown) => void;
}

/**
 * Pure, React-free coordinator for authenticated session hydration and account
 * switching. Tracking `activeUserId`, `hydratedUserId`, and `inFlightUserId`
 * inside this controller eliminates `authUser` React-state dependencies from
 * auth subscription effects, preventing mid-hydration self-cancellation and
 * duplicate initialization while keeping token-based staleness protection.
 */
export class AuthHydrationController {
  private hydrationToken = 0;
  private hydratedUserId: string | null = null;
  private activeUserId: string | null = null;
  private inFlightUserId: string | null = null;
  private profileFallbackError: string | null = null;
  private profileFetchStatus: ProfileFetchStatus | null = null;

  getHydratedUserId(): string | null {
    return this.hydratedUserId;
  }

  getActiveUserId(): string | null {
    return this.activeUserId;
  }

  getInFlightUserId(): string | null {
    return this.inFlightUserId;
  }

  getProfileFallbackError(): string | null {
    return this.profileFallbackError;
  }

  getProfileFetchStatus(): ProfileFetchStatus | null {
    return this.profileFetchStatus;
  }

  setProfileFallbackState(
    status: ProfileFetchStatus | null,
    error: string | null
  ): void {
    this.profileFetchStatus = status;
    this.profileFallbackError = error;
  }

  clearProfileFallbackError(): void {
    this.profileFallbackError = null;
    if (
      this.profileFetchStatus === 'not_configured' ||
      this.profileFetchStatus === 'select_error' ||
      this.profileFetchStatus === 'upsert_error'
    ) {
      this.profileFetchStatus = 'retrieved';
    }
  }

  isHydratedFor(userId: string): boolean {
    return this.hydratedUserId === userId;
  }

  markHydrated(userId: string): void {
    this.activeUserId = userId;
    this.hydratedUserId = userId;
    if (this.inFlightUserId === userId) {
      this.inFlightUserId = null;
    }
  }

  clearHydratedUser(): void {
    this.hydratedUserId = null;
  }

  /**
   * Invalidates any in-flight hydration immediately and resets session state
   * for guest mode without exposing the previous account's cached progress.
   */
  handleSignedOut(deps: Pick<
    AuthHydrationDeps,
    | 'loadGuestProgress'
    | 'onSetProgress'
    | 'onSetAuthUser'
    | 'onSetPendingMigration'
    | 'onSetSyncStatus'
    | 'onSetSyncError'
    | 'onSetRepo'
  >): void {
    this.hydrationToken += 1;
    this.hydratedUserId = null;
    this.activeUserId = null;
    this.inFlightUserId = null;
    this.profileFallbackError = null;
    this.profileFetchStatus = null;
    deps.onSetRepo(null);
    deps.onSetAuthUser(null);
    deps.onSetPendingMigration(null);
    deps.onSetSyncError(null);
    deps.onSetSyncStatus('local');
    deps.onSetProgress(deps.loadGuestProgress());
  }

  async hydrate(session: Session, deps: AuthHydrationDeps): Promise<void> {
    const userId = session.user.id;
    const email = session.user.email ?? '';
    const userMeta = session.user.user_metadata;
    const metaName =
      typeof userMeta?.display_name === 'string' && userMeta.display_name.trim()
        ? userMeta.display_name
        : typeof userMeta?.full_name === 'string' && userMeta.full_name.trim()
          ? userMeta.full_name
          : typeof userMeta?.name === 'string' && userMeta.name.trim()
            ? userMeta.name
            : undefined;

    // Already hydrated for this exact user — do nothing
    if (this.hydratedUserId === userId) return;

    // Avoid canceling and restarting an identical in-flight hydration (e.g. overlapping INITIAL_SESSION & getCurrentSession)
    if (this.inFlightUserId === userId) return;

    const isAccountSwitch =
      (this.activeUserId !== null && this.activeUserId !== userId) ||
      (this.hydratedUserId !== null && this.hydratedUserId !== userId);

    const token = ++this.hydrationToken;
    this.inFlightUserId = userId;
    let resolvedDisplayName = metaName ?? 'Traveler';

    // Clear stale progress immediately when switching accounts so account B never sees account A's data
    if (isAccountSwitch) {
      deps.onSetProgress(deps.createFreshProgress());
      deps.onSetPendingMigration(null);
      deps.onSetAuthUser(null);
      deps.onSetRepo(null);
    }

    this.activeUserId = userId;
    this.hydratedUserId = null;
    this.profileFallbackError = null;
    this.profileFetchStatus = null;
    deps.onSetSyncStatus('loading');
    deps.onSetSyncError(null);

    try {
      const profileResult: ProfileFetchResult = deps.fetchOrEnsureUserProfileResult
        ? await deps.fetchOrEnsureUserProfileResult(userId, email, metaName)
        : deps.fetchOrEnsureUserProfile
          ? {
              profile: await deps.fetchOrEnsureUserProfile(userId, email, metaName),
              fallbackUsed: false,
              status: 'retrieved',
            }
          : (() => {
              throw new Error('Profile loader is not configured.');
            })();
      if (this.hydrationToken !== token) return;

      const { profile } = profileResult;
      const profileWarning = profileResult.fallbackUsed
        ? (profileResult.error ??
          'Could not load your cloud profile. Using a temporary profile on this device.')
        : null;
      this.profileFetchStatus =
        profileResult.status ?? (profileResult.fallbackUsed ? 'select_error' : 'retrieved');
      this.profileFallbackError = profileWarning;
      if (profileWarning) {
        deps.onSetSyncError(profileWarning);
      }

      resolvedDisplayName = profile.displayName;

      const repo = deps.createRepo(userId, profile.displayName);
      deps.onSetRepo(repo);
      deps.onSetAuthUser({ id: userId, email, profile });

      const cloudSnapshot = await repo.loadCloudSnapshot();
      if (this.hydrationToken !== token) return;

      // Load ONLY this authenticated user's isolated offline cache (never guest data)
      const userCache = deps.loadUserCache(userId, profile.displayName);
      const localGuest = deps.loadGuestProgress();
      const guestHasData = deps.hasMeaningfulProgress(localGuest);

      if (guestHasData) {
        const reconciledCloud =
          cloudSnapshot && userCache && deps.hasMeaningfulProgress(userCache)
            ? deps.mergeProgress(cloudSnapshot, userCache, profile.displayName)
            : (cloudSnapshot ??
              (deps.hasMeaningfulProgress(userCache) ? userCache : null));
        // Present explicit user choice before modifying either cloud or local data
        deps.onSetPendingMigration({
          userId,
          userEmail: email,
          displayName: profile.displayName,
          localProgress: localGuest,
          cloudProgress: reconciledCloud,
        });
        if (profileWarning) {
          deps.onSetSyncError(profileWarning);
          deps.onSetSyncStatus('error');
        } else {
          deps.onSetSyncStatus('loading');
        }
        return;
      }

      const reconciled = deps.reconcileProgress({
        displayName: profile.displayName,
        cloudSnapshot,
        cachedProgress: userCache,
      });

      deps.onSetProgress(reconciled.progress);
      deps.saveUserCache(userId, reconciled.progress);
      this.hydratedUserId = userId;

      if (reconciled.shouldSyncCloud) {
        if (!profileWarning) {
          deps.onSetSyncStatus('syncing');
        }
        try {
          await repo.save(reconciled.progress);
          if (this.hydrationToken !== token) return;
          deps.saveUserCache(userId, reconciled.progress);
          if (profileWarning) {
            deps.onSetSyncError(profileWarning);
            deps.onSetSyncStatus('error');
          } else {
            deps.onSetSyncStatus('synced');
          }
        } catch (syncErr) {
          if (this.hydrationToken !== token) return;
          deps.onRepositoryError(syncErr);
        }
      } else if (profileWarning) {
        deps.onSetSyncError(profileWarning);
        deps.onSetSyncStatus('error');
      } else {
        deps.onSetSyncStatus('synced');
      }
    } catch (err) {
      if (this.hydrationToken !== token) return;
      if (
        err instanceof RepositoryError &&
        (err.code === 'SESSION_EXPIRED' || err.code === 'UNAUTHORIZED')
      ) {
        this.hydratedUserId = null;
        deps.onSetProgress(deps.createFreshProgress());
        deps.onRepositoryError(err);
        return;
      }

      // Cloud load failed (e.g. offline/network error): recover ONLY this user's isolated cache
      const offlineCache = deps.resolveOfflineFallback(
        userId,
        resolvedDisplayName
      );
      if (offlineCache) {
        deps.onSetRepo(deps.createRepo(userId, resolvedDisplayName));
        deps.onSetProgress(offlineCache);
        this.hydratedUserId = userId;
      }
      deps.onRepositoryError(err);
    } finally {
      if (this.hydrationToken === token && this.inFlightUserId === userId) {
        this.inFlightUserId = null;
      }
    }
  }
}
