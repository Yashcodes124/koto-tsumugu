import test from 'node:test';
import assert from 'node:assert/strict';
import type { Session } from '@supabase/supabase-js';
import type { LearnerProgress } from '../types/adventure';
import type {
  AuthUserSummary,
  PendingMigrationState,
  SyncStatus,
  UserProfileRecord,
} from '../types/auth';
import {
  AuthHydrationController,
  type AuthHydrationDeps,
} from './authHydration';
import {
  GUEST_STORAGE_KEY,
  loadUserCacheSync,
  reconcileAuthenticatedProgress,
  RepositoryError,
  resolveAuthenticatedOfflineFallback,
  saveUserCacheSync,
} from './progressRepository';
import {
  createInitialProgress,
  recordLessonCompletion,
} from '../utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
} from '../utils/progressMigration';
import { LESSONS } from '../data/curriculum';

function makeSession(userId: string, email: string, name?: string): Session {
  return {
    user: {
      id: userId,
      email,
      user_metadata: name ? { display_name: name } : {},
    },
  } as unknown as Session;
}

function makeProfile(userId: string, displayName: string): UserProfileRecord {
  return {
    id: userId,
    displayName,
    avatarUrl: 'mochi',
    preferredLevel: 'Foundation',
    createdAt: '2026-12-20T00:00:00.000Z',
    updatedAt: '2026-12-20T00:00:00.000Z',
  };
}

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function withMockLocalStorage(fn: (store: Map<string, string>) => Promise<void> | void) {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  return Promise.resolve()
    .then(() => fn(store))
    .finally(() => {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    });
}

function createHarness(options: {
  store: Map<string, string>;
  fetchProfileImpl?: (userId: string, email: string, metaName?: string) => Promise<UserProfileRecord>;
  loadCloudImpl?: (userId: string) => Promise<LearnerProgress | null>;
  saveImpl?: (userId: string, progress: LearnerProgress) => Promise<void>;
}) {
  const events = {
    profileCalls: [] as string[],
    cloudLoadCalls: [] as string[],
    saveCalls: [] as { userId: string; xp: number }[],
    progressWrites: [] as LearnerProgress[],
    authUserWrites: [] as (AuthUserSummary | null)[],
    syncStatusWrites: [] as SyncStatus[],
    syncErrorWrites: [] as (string | null)[],
    migrationWrites: [] as (PendingMigrationState | null)[],
    repoErrors: [] as unknown[],
  };

  let currentProgress: LearnerProgress = createInitialProgress('2026-12-20');
  let currentAuthUser: AuthUserSummary | null = null;
  let currentStatus: SyncStatus = 'local';
  let currentPending: PendingMigrationState | null = null;

  const deps: AuthHydrationDeps = {
    fetchOrEnsureUserProfile: async (userId, email, metaName) => {
      events.profileCalls.push(userId);
      if (options.fetchProfileImpl) {
        return options.fetchProfileImpl(userId, email, metaName);
      }
      return makeProfile(userId, metaName ?? `User-${userId}`);
    },
    createRepo: (userId) => ({
      loadCloudSnapshot: async () => {
        events.cloudLoadCalls.push(userId);
        if (options.loadCloudImpl) {
          return options.loadCloudImpl(userId);
        }
        return null;
      },
      save: async (progress) => {
        events.saveCalls.push({ userId, xp: progress.xp });
        if (options.saveImpl) {
          return options.saveImpl(userId, progress);
        }
      },
    }),
    loadUserCache: (userId, displayName) => loadUserCacheSync(userId, displayName),
    saveUserCache: (userId, progress) => saveUserCacheSync(userId, progress),
    loadGuestProgress: () => {
      const raw = options.store.get(GUEST_STORAGE_KEY);
      if (!raw) return createInitialProgress('2026-12-20');
      return JSON.parse(raw) as LearnerProgress;
    },
    hasMeaningfulProgress,
    mergeProgress: mergeLearnerProgress,
    reconcileProgress: reconcileAuthenticatedProgress,
    resolveOfflineFallback: resolveAuthenticatedOfflineFallback,
    createFreshProgress: () => createInitialProgress('2026-12-20'),
    onSetProgress: (p) => {
      currentProgress = p;
      events.progressWrites.push(p);
    },
    onSetAuthUser: (u) => {
      currentAuthUser = u;
      events.authUserWrites.push(u);
    },
    onSetPendingMigration: (m) => {
      currentPending = m;
      events.migrationWrites.push(m);
    },
    onSetSyncStatus: (s) => {
      currentStatus = s;
      events.syncStatusWrites.push(s);
    },
    onSetSyncError: (e) => {
      events.syncErrorWrites.push(e);
    },
    onSetRepo: () => {},
    onRepositoryError: (err) => {
      events.repoErrors.push(err);
      if (err instanceof RepositoryError && (err.code === 'SESSION_EXPIRED' || err.code === 'UNAUTHORIZED')) {
        currentStatus = 'session_expired';
      } else {
        currentStatus = 'offline';
      }
      events.syncStatusWrites.push(currentStatus);
    },
  };

  return {
    deps,
    events,
    getState: () => ({ currentProgress, currentAuthUser, currentStatus, currentPending }),
  };
}

test('Stage A: initial authenticated hydration loads cloud progress and saves isolated cache', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const cloudA = recordLessonCompletion(
      createInitialProgress('2026-12-20'),
      LESSONS[0],
      3,
      3,
      '2026-12-20T09:00:00.000Z'
    ).progress;

    const h = createHarness({
      store,
      loadCloudImpl: async () => cloudA,
    });

    await controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);

    assert.equal(controller.getHydratedUserId(), 'user-a');
    assert.equal(controller.getInFlightUserId(), null);
    assert.equal(h.getState().currentProgress.xp, cloudA.xp);
    assert.equal(h.getState().currentStatus, 'synced');
    assert.equal(h.getState().currentAuthUser?.id, 'user-a');
    assert.equal(h.events.profileCalls.length, 1);
    assert.equal(h.events.cloudLoadCalls.length, 1);
    assert.equal(h.events.saveCalls.length, 0);
    assert.equal(loadUserCacheSync('user-a', 'Aoi')?.xp, cloudA.xp);
  });
});

test('Stage A: overlapping auth events during hydration do not cancel or duplicate requests', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const cloudDeferred = createDeferred<LearnerProgress | null>();
    const cloudA = { ...createInitialProgress('2026-12-20'), xp: 140 };

    const h = createHarness({
      store,
      loadCloudImpl: () => cloudDeferred.promise,
    });

    const first = controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);
    // Wait until setAuthUser has fired mid-hydration and cloud load is in flight
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(h.getState().currentAuthUser?.id, 'user-a');
    assert.equal(controller.getInFlightUserId(), 'user-a');

    // Simulate overlapping INITIAL_SESSION / TOKEN_REFRESHED / USER_UPDATED for same user mid-hydration
    const second = controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);
    const third = controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);

    cloudDeferred.resolve(cloudA);
    await Promise.all([first, second, third]);

    assert.equal(h.events.profileCalls.length, 1);
    assert.equal(h.events.cloudLoadCalls.length, 1);
    assert.equal(controller.getHydratedUserId(), 'user-a');
    assert.equal(h.getState().currentProgress.xp, 140);
    assert.equal(h.getState().currentStatus, 'synced');
  });
});

test('Stage A: rapid account switching clears stale data and blocks account A from overwriting account B', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const cloudADeferred = createDeferred<LearnerProgress | null>();
    const cloudBDeferred = createDeferred<LearnerProgress | null>();

    const cloudA = { ...createInitialProgress('2026-12-20'), xp: 999 };
    const cloudB = { ...createInitialProgress('2026-12-20'), xp: 25 };

    const h = createHarness({
      store,
      loadCloudImpl: (userId) =>
        userId === 'user-a' ? cloudADeferred.promise : cloudBDeferred.promise,
    });

    const hydA = controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(h.getState().currentAuthUser?.id, 'user-a');

    // Switch rapidly to account B while A's cloud snapshot is still pending
    const hydB = controller.hydrate(makeSession('user-b', 'b@example.com', 'Ren'), h.deps);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(h.getState().currentAuthUser?.id, 'user-b');
    assert.equal(controller.getActiveUserId(), 'user-b');

    // Account B finishes first
    cloudBDeferred.resolve(cloudB);
    await hydB;
    assert.equal(controller.getHydratedUserId(), 'user-b');
    assert.equal(h.getState().currentProgress.xp, 25);

    // Account A's stale request resolves later with 999 XP — MUST be discarded completely
    cloudADeferred.resolve(cloudA);
    await hydA;

    assert.equal(controller.getHydratedUserId(), 'user-b');
    assert.equal(h.getState().currentAuthUser?.id, 'user-b');
    assert.equal(h.getState().currentProgress.xp, 25);
    assert.equal(loadUserCacheSync('user-a', 'Aoi'), null);
    assert.equal(loadUserCacheSync('user-b', 'Ren')?.xp, 25);
  });
});

test('Stage A: sign-out during outstanding request discards response and restores guest state', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const guestProgress = { ...createInitialProgress('2026-12-20'), xp: 12 };
    store.set(GUEST_STORAGE_KEY, JSON.stringify(guestProgress));

    const cloudDeferred = createDeferred<LearnerProgress | null>();
    const h = createHarness({
      store,
      loadCloudImpl: () => cloudDeferred.promise,
    });

    const hydA = controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(controller.getInFlightUserId(), 'user-a');

    // Sign out before cloud request finishes
    controller.handleSignedOut(h.deps);
    assert.equal(controller.getHydratedUserId(), null);
    assert.equal(controller.getActiveUserId(), null);
    assert.equal(h.getState().currentAuthUser, null);
    assert.equal(h.getState().currentStatus, 'local');
    assert.equal(h.getState().currentProgress.xp, 12);

    // Delayed cloud response resolves after sign-out — MUST NOT leak into guest state
    cloudDeferred.resolve({ ...createInitialProgress('2026-12-20'), xp: 777 });
    await hydA;

    assert.equal(controller.getHydratedUserId(), null);
    assert.equal(h.getState().currentAuthUser, null);
    assert.equal(h.getState().currentProgress.xp, 12);
    assert.equal(loadUserCacheSync('user-a', 'Aoi'), null);
  });
});

test('Stage A: offline fallback recovers only the authenticated user cache and isolates guest/other users', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const guestProgress = { ...createInitialProgress('2026-12-20'), xp: 500 };
    const userACache = { ...createInitialProgress('2026-12-20'), xp: 180 };
    store.set(GUEST_STORAGE_KEY, JSON.stringify(guestProgress));
    saveUserCacheSync('user-a', userACache);

    const hA = createHarness({
      store,
      loadCloudImpl: async () => {
        throw new Error('Failed to fetch: offline');
      },
    });
    await controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), hA.deps);
    assert.equal(controller.getHydratedUserId(), 'user-a');
    assert.equal(hA.getState().currentProgress.xp, 180);
    assert.equal(hA.getState().currentStatus, 'offline');

    // Switch to user B who has NO cache while offline — MUST NOT see user A's 180 or guest's 500
    const hB = createHarness({
      store,
      loadCloudImpl: async () => {
        throw new Error('Failed to fetch: offline');
      },
    });
    await controller.hydrate(makeSession('user-b', 'b@example.com', 'Ren'), hB.deps);
    assert.equal(controller.getHydratedUserId(), null);
    assert.equal(hB.getState().currentProgress.xp, 0);
    assert.equal(hB.getState().currentStatus, 'offline');
  });
});

test('Stage A: unauthorized/session-expired error resets stale progress and clears hydrated flag', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    saveUserCacheSync('user-a', { ...createInitialProgress('2026-12-20'), xp: 300 });

    const h = createHarness({
      store,
      loadCloudImpl: async () => {
        throw new RepositoryError('SESSION_EXPIRED', 'Token expired');
      },
    });

    await controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);
    assert.equal(controller.getHydratedUserId(), null);
    assert.equal(h.getState().currentProgress.xp, 0);
    assert.equal(h.getState().currentStatus, 'session_expired');
  });
});

test('Stage A: guest-to-account migration modal triggers when meaningful guest data exists', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const guestWithLesson = recordLessonCompletion(
      createInitialProgress('2026-12-20'),
      LESSONS[0],
      3,
      3,
      '2026-12-20T08:00:00.000Z'
    ).progress;
    const cloudA = { ...createInitialProgress('2026-12-20'), xp: 200 };
    store.set(GUEST_STORAGE_KEY, JSON.stringify(guestWithLesson));

    const h = createHarness({
      store,
      loadCloudImpl: async () => cloudA,
    });

    await controller.hydrate(makeSession('user-a', 'a@example.com', 'Aoi'), h.deps);

    assert.equal(controller.getHydratedUserId(), null);
    assert.ok(h.getState().currentPending);
    assert.equal(h.getState().currentPending?.userId, 'user-a');
    assert.equal(h.getState().currentPending?.localProgress.xp, guestWithLesson.xp);
    assert.equal(h.getState().currentPending?.cloudProgress?.xp, 200);
  });
});
