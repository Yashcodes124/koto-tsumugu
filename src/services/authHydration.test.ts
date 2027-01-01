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
  fetchOrEnsureUserProfileResult,
  type ProfileClientLike,
  type ProfileFetchResult,
} from './authService';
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
  fetchProfileResultImpl?: (userId: string, email: string, metaName?: string) => Promise<ProfileFetchResult>;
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
  let currentSyncError: string | null = null;
  let currentPending: PendingMigrationState | null = null;

  const deps: AuthHydrationDeps = {
    ...(options.fetchProfileResultImpl
      ? {
          fetchOrEnsureUserProfileResult: async (userId, email, metaName) => {
            events.profileCalls.push(userId);
            return options.fetchProfileResultImpl!(userId, email, metaName);
          },
        }
      : {
          fetchOrEnsureUserProfile: async (userId, email, metaName) => {
            events.profileCalls.push(userId);
            if (options.fetchProfileImpl) {
              return options.fetchProfileImpl(userId, email, metaName);
            }
            return makeProfile(userId, metaName ?? `User-${userId}`);
          },
        }),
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
      currentSyncError = e;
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
    getState: () => ({
      currentProgress,
      currentAuthUser,
      currentStatus,
      currentSyncError,
      currentPending,
    }),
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

test('Phase 8: fetchOrEnsureUserProfileResult reports read, upsert, and unconfigured fallbacks honestly', async () => {
  // 1) Unconfigured client uses fallback and sets error
  const unconfigured = await fetchOrEnsureUserProfileResult(
    'user-1',
    'aoi@example.com',
    'Aoi',
    null
  );
  assert.equal(unconfigured.fallbackUsed, true);
  assert.equal(unconfigured.status, 'not_configured');
  assert.equal(unconfigured.profile.displayName, 'Aoi');
  assert.ok(unconfigured.error?.includes('not configured'));

  // 2) Existing profile row returns cleanly without fallback
  const existingClient: ProfileClientLike = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: {
              id: 'user-1',
              display_name: 'Aoi Chan',
              avatar_url: 'hana',
              preferred_level: 'N4',
            },
            error: null,
          }),
        }),
      }),
      upsert: () => ({
        select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    }),
  };
  const existing = await fetchOrEnsureUserProfileResult(
    'user-1',
    'aoi@example.com',
    'Aoi',
    existingClient
  );
  assert.equal(existing.fallbackUsed, false);
  assert.equal(existing.status, 'retrieved');
  assert.equal(existing.error, undefined);
  assert.equal(existing.profile.displayName, 'Aoi Chan');
  assert.equal(existing.profile.avatarUrl, 'hana');
  assert.equal(existing.profile.preferredLevel, 'N4');

  // 3) Read error returns fallback profile AND reports the read failure
  const readErrClient: ProfileClientLike = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: null,
            error: { code: '42501', message: 'permission denied for table profiles' },
          }),
        }),
      }),
      upsert: () => ({
        select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    }),
  };
  const readErr = await fetchOrEnsureUserProfileResult(
    'user-1',
    'aoi@example.com',
    undefined,
    readErrClient
  );
  assert.equal(readErr.fallbackUsed, true);
  assert.equal(readErr.status, 'select_error');
  assert.equal(readErr.profile.displayName, 'aoi');
  assert.ok(readErr.error?.includes('permission denied'));

  // 4) Missing row + failed self-heal upsert surfaces upsert error explicitly
  const upsertErrClient: ProfileClientLike = {
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
      upsert: () => ({
        select: () => ({
          maybeSingle: async () => ({
            data: null,
            error: { code: '23514', message: 'constraint violation' },
          }),
        }),
      }),
    }),
  };
  const upsertErr = await fetchOrEnsureUserProfileResult(
    'user-1',
    'aoi@example.com',
    'Aoi',
    upsertErrClient
  );
  assert.equal(upsertErr.fallbackUsed, true);
  assert.equal(upsertErr.status, 'upsert_error');
  assert.ok(upsertErr.error?.includes('Could not create missing user profile'));
  assert.ok(upsertErr.error?.includes('constraint violation'));

  // 5) Missing row + successful self-heal upsert returns fallbackUsed=false
  const healClient: ProfileClientLike = {
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
      upsert: () => ({
        select: () => ({
          maybeSingle: async () => ({
            data: {
              id: 'user-1',
              display_name: 'Aoi',
              avatar_url: 'mochi',
              preferred_level: 'Foundation',
            },
            error: null,
          }),
        }),
      }),
    }),
  };
  const healed = await fetchOrEnsureUserProfileResult(
    'user-1',
    'aoi@example.com',
    'Aoi',
    healClient
  );
  assert.equal(healed.fallbackUsed, false);
  assert.equal(healed.status, 'self_healed');
  assert.equal(healed.error, undefined);
  assert.equal(healed.profile.displayName, 'Aoi');
});

test('Phase 8: AuthHydrationController distinguishes all 5 profile fetch outcomes and avoids misleading synced status', async () => {
  await withMockLocalStorage(async (store) => {
    const cloudProgress = { ...createInitialProgress('2026-12-20'), xp: 240 };

    // 1) Supabase not configured
    {
      const controller = new AuthHydrationController();
      const h = createHarness({
        store,
        fetchProfileResultImpl: (uid, email, name) =>
          fetchOrEnsureUserProfileResult(uid, email, name, null),
        loadCloudImpl: async () => cloudProgress,
      });
      await controller.hydrate(makeSession('u-nc', 'nc@example.com', 'Mina'), h.deps);

      assert.equal(controller.getProfileFetchStatus(), 'not_configured');
      assert.ok(controller.getProfileFallbackError()?.includes('not configured'));
      assert.equal(h.getState().currentAuthUser?.id, 'u-nc');
      assert.equal(h.getState().currentStatus, 'error');
      assert.ok(h.getState().currentSyncError?.includes('not configured'));
      assert.equal(h.events.syncStatusWrites.includes('synced'), false);
    }

    // 2) Profile SELECT failure — user stays signed in, isolated cache kept, never reports synced
    {
      const controller = new AuthHydrationController();
      saveUserCacheSync('u-other', { ...createInitialProgress('2026-12-20'), xp: 999 });
      store.set(GUEST_STORAGE_KEY, JSON.stringify({ ...createInitialProgress('2026-12-20'), xp: 0 }));

      const selectFailClient: ProfileClientLike = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: null,
                error: { code: '42501', message: 'RLS denied profiles read' },
              }),
            }),
          }),
          upsert: () => ({
            select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
          }),
        }),
      };

      const h = createHarness({
        store,
        fetchProfileResultImpl: (uid, email, name) =>
          fetchOrEnsureUserProfileResult(uid, email, name, selectFailClient),
        loadCloudImpl: async () => cloudProgress,
      });
      await controller.hydrate(makeSession('u-sel', 'sel@example.com', 'Ken'), h.deps);

      assert.equal(controller.getProfileFetchStatus(), 'select_error');
      assert.equal(controller.getHydratedUserId(), 'u-sel');
      assert.equal(h.getState().currentAuthUser?.id, 'u-sel');
      assert.equal(h.getState().currentAuthUser?.profile.displayName, 'Ken');
      assert.equal(h.getState().currentProgress.xp, 240);
      assert.equal(loadUserCacheSync('u-sel', 'Ken')?.xp, 240);
      assert.equal(h.getState().currentStatus, 'error');
      assert.ok(h.getState().currentSyncError?.includes('RLS denied profiles read'));
      assert.equal(h.events.syncStatusWrites.includes('synced'), false);
    }

    // 3) Missing profile successfully self-healed through UPSERT — reaches synced cleanly
    {
      const controller = new AuthHydrationController();
      const healClient: ProfileClientLike = {
        from: () => ({
          select: () => ({
            eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
          }),
          upsert: () => ({
            select: () => ({
              maybeSingle: async () => ({
                data: {
                  id: 'u-heal',
                  display_name: 'Yuki',
                  avatar_url: 'sora',
                  preferred_level: 'N5',
                },
                error: null,
              }),
            }),
          }),
        }),
      };

      const h = createHarness({
        store,
        fetchProfileResultImpl: (uid, email, name) =>
          fetchOrEnsureUserProfileResult(uid, email, name, healClient),
        loadCloudImpl: async () => cloudProgress,
      });
      await controller.hydrate(makeSession('u-heal', 'yuki@example.com', 'Yuki'), h.deps);

      assert.equal(controller.getProfileFetchStatus(), 'self_healed');
      assert.equal(controller.getProfileFallbackError(), null);
      assert.equal(h.getState().currentAuthUser?.profile.avatarUrl, 'sora');
      assert.equal(h.getState().currentAuthUser?.profile.preferredLevel, 'N5');
      assert.equal(h.getState().currentStatus, 'synced');
      assert.equal(h.getState().currentSyncError, null);
    }

    // 4) Profile UPSERT failure (even when cloud progress save runs and succeeds) — stays error
    {
      const controller = new AuthHydrationController();
      saveUserCacheSync(
        'u-up',
        recordLessonCompletion(
          createInitialProgress('2026-12-20'),
          LESSONS[0],
          3,
          3,
          '2026-12-20T00:00:00.000Z'
        ).progress
      );
      const upsertFailClient: ProfileClientLike = {
        from: () => ({
          select: () => ({
            eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
          }),
          upsert: () => ({
            select: () => ({
              maybeSingle: async () => ({
                data: null,
                error: { code: '23503', message: 'fk violation' },
              }),
            }),
          }),
        }),
      };

      const h = createHarness({
        store,
        fetchProfileResultImpl: (uid, email, name) =>
          fetchOrEnsureUserProfileResult(uid, email, name, upsertFailClient),
        loadCloudImpl: async () => null,
      });
      await controller.hydrate(makeSession('u-up', 'up@example.com', 'Sora'), h.deps);

      assert.equal(controller.getProfileFetchStatus(), 'upsert_error');
      assert.equal(controller.getHydratedUserId(), 'u-up');
      assert.equal(h.events.saveCalls.length, 1);
      assert.equal(h.getState().currentStatus, 'error');
      assert.ok(h.getState().currentSyncError?.includes('Could not create missing user profile'));
      assert.ok(h.getState().currentSyncError?.includes('fk violation'));
      assert.equal(h.events.syncStatusWrites.includes('synced'), false);
    }

    // 5) Existing profile retrieved cleanly — reaches synced cleanly
    {
      const controller = new AuthHydrationController();
      const retrievedClient: ProfileClientLike = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: {
                  id: 'u-ok',
                  display_name: 'Hana Real',
                  avatar_url: 'hana',
                  preferred_level: 'N4',
                },
                error: null,
              }),
            }),
          }),
          upsert: () => ({
            select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
          }),
        }),
      };

      const h = createHarness({
        store,
        fetchProfileResultImpl: (uid, email, name) =>
          fetchOrEnsureUserProfileResult(uid, email, name, retrievedClient),
        loadCloudImpl: async () => cloudProgress,
      });
      await controller.hydrate(makeSession('u-ok', 'hana@example.com', 'Hana'), h.deps);

      assert.equal(controller.getProfileFetchStatus(), 'retrieved');
      assert.equal(controller.getProfileFallbackError(), null);
      assert.equal(h.getState().currentAuthUser?.profile.displayName, 'Hana Real');
      assert.equal(h.getState().currentStatus, 'synced');
      assert.equal(h.getState().currentSyncError, null);
    }
  });
});

test('Phase 8: profile fallback error survives pending guest migration, isolates account switches, and clears on sign-out', async () => {
  await withMockLocalStorage(async (store) => {
    // A) Pending guest migration preserves profile error instead of masking with loading
    const guestWithLesson = recordLessonCompletion(
      createInitialProgress('2026-12-20'),
      LESSONS[0],
      3,
      3,
      '2026-12-20T08:00:00.000Z'
    ).progress;
    store.set(GUEST_STORAGE_KEY, JSON.stringify(guestWithLesson));

    const controllerMig = new AuthHydrationController();
    const hMig = createHarness({
      store,
      fetchProfileResultImpl: async (uid, _email, name) => ({
        profile: makeProfile(uid, name ?? 'Aoi'),
        fallbackUsed: true,
        status: 'select_error',
        error: 'Could not load user profile: timeout',
      }),
      loadCloudImpl: async () => ({ ...createInitialProgress('2026-12-20'), xp: 50 }),
    });
    await controllerMig.hydrate(makeSession('u-mig', 'm@example.com', 'Aoi'), hMig.deps);
    assert.ok(hMig.getState().currentPending);
    assert.equal(hMig.getState().currentStatus, 'error');
    assert.equal(hMig.getState().currentSyncError, 'Could not load user profile: timeout');

    // Clear guest data for account switch test
    store.delete(GUEST_STORAGE_KEY);

    // B) Stale profile failure from User A does not overwrite User B's clean synced state
    const controllerSwitch = new AuthHydrationController();
    const deferredA = createDeferred<ProfileFetchResult>();
    const hSwitch = createHarness({
      store,
      fetchProfileResultImpl: (uid, _email, name) =>
        uid === 'u-a'
          ? deferredA.promise
          : Promise.resolve({
              profile: makeProfile(uid, name ?? 'Ren'),
              fallbackUsed: false,
              status: 'retrieved',
            }),
      loadCloudImpl: async () => ({ ...createInitialProgress('2026-12-20'), xp: 75 }),
    });

    const hydA = controllerSwitch.hydrate(makeSession('u-a', 'a@example.com', 'Aoi'), hSwitch.deps);
    const hydB = controllerSwitch.hydrate(makeSession('u-b', 'b@example.com', 'Ren'), hSwitch.deps);
    await hydB;

    assert.equal(controllerSwitch.getHydratedUserId(), 'u-b');
    assert.equal(hSwitch.getState().currentStatus, 'synced');
    assert.equal(hSwitch.getState().currentSyncError, null);

    deferredA.resolve({
      profile: makeProfile('u-a', 'Aoi'),
      fallbackUsed: true,
      status: 'select_error',
      error: 'Could not load user profile: stale failure',
    });
    await hydA;

    assert.equal(controllerSwitch.getHydratedUserId(), 'u-b');
    assert.equal(controllerSwitch.getProfileFallbackError(), null);
    assert.equal(controllerSwitch.getProfileFetchStatus(), 'retrieved');
    assert.equal(hSwitch.getState().currentStatus, 'synced');
    assert.equal(hSwitch.getState().currentSyncError, null);

    // C) Sign-out clears any stored profile fallback state
    controllerSwitch.setProfileFallbackState('select_error', 'temporary error');
    controllerSwitch.handleSignedOut(hSwitch.deps);
    assert.equal(controllerSwitch.getProfileFallbackError(), null);
    assert.equal(controllerSwitch.getProfileFetchStatus(), null);
    assert.equal(hSwitch.getState().currentStatus, 'local');
    assert.equal(hSwitch.getState().currentSyncError, null);
  });
});

test('Phase A1: Google OAuth metadata (full_name/name) hydrates cleanly and preserves display_name precedence', async () => {
  await withMockLocalStorage(async (store) => {
    const controller = new AuthHydrationController();
    const seenMetaNames: (string | undefined)[] = [];

    const googleSession = {
      user: {
        id: 'google-user-1',
        email: 'sakura@gmail.com',
        user_metadata: {
          full_name: 'Sakura Tanaka',
          name: 'Sakura',
        },
      },
    } as unknown as Session;

    const h = createHarness({
      store,
      fetchProfileResultImpl: async (uid, _email, metaName) => {
        seenMetaNames.push(metaName);
        return {
          profile: makeProfile(uid, metaName ?? 'Fallback'),
          fallbackUsed: false,
          status: 'self_healed',
        };
      },
      loadCloudImpl: async () => ({ ...createInitialProgress('2026-12-20'), xp: 40 }),
    });

    await controller.hydrate(googleSession, h.deps);
    assert.deepEqual(seenMetaNames, ['Sakura Tanaka']);
    assert.equal(h.getState().currentAuthUser?.profile.displayName, 'Sakura Tanaka');
    assert.equal(h.getState().currentStatus, 'synced');

    // Switch to account with explicit display_name + full_name: display_name wins
    const emailSession = {
      user: {
        id: 'email-user-2',
        email: 'ken@example.com',
        user_metadata: {
          display_name: 'Kenji',
          full_name: 'Kenji Full',
        },
      },
    } as unknown as Session;
    await controller.hydrate(emailSession, h.deps);
    assert.deepEqual(seenMetaNames, ['Sakura Tanaka', 'Kenji']);
    assert.equal(h.getState().currentAuthUser?.profile.displayName, 'Kenji');
    assert.equal(controller.getHydratedUserId(), 'email-user-2');
  });
});
