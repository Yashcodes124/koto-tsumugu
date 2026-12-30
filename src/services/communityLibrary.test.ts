import assert from 'node:assert/strict';
import test from 'node:test';
import type { CommunityResource } from '../types/community';
import {
  ALLOWED_RESOURCE_EXTENSIONS,
  buildSafeStoragePath,
  canManageResource,
  canTransitionModerationStatus,
  filterVisibleResources,
  FORBIDDEN_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  validateExternalUrl,
  validateResourceSubmission,
  validateUploadFile,
} from '../utils/communityValidation';
import {
  classifyCommunityError,
  sanitizeCommunitySearchTerm,
  SupabaseCommunityRepository,
} from './communityRepository';

function makeResource(overrides: Partial<CommunityResource>): CommunityResource {
  return {
    id: 'res-1',
    uploaderId: 'user-a',
    uploaderName: 'Aiko',
    title: 'N5 Particle Guide',
    description: 'Clear summary of wa, ga, wo, ni, and de with examples.',
    category: 'grammar_notes',
    level: 'N5',
    resourceType: 'pdf',
    language: 'English / Japanese',
    tags: ['particles', 'n5'],
    externalUrl: null,
    storagePath: 'user-a/123-n5-particles.pdf',
    fileName: 'n5-particles.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 245_000,
    sourceAttribution: 'Original study notes',
    licenseDeclaration: 'Original work shared under CC BY-NC 4.0',
    status: 'pending',
    rejectionReason: null,
    editorFeatured: false,
    approvedBy: null,
    approvedAt: null,
    bookmarksCount: 0,
    downloadsCount: 0,
    createdAt: '2026-12-13T00:00:00.000Z',
    updatedAt: '2026-12-13T00:00:00.000Z',
    ...overrides,
  };
}

test('File upload validation blocks dangerous extensions, oversized files, and traversal names', () => {
  assert.equal(
    validateUploadFile({
      name: 'jlpt-n5-notes.pdf',
      size: 1024 * 500,
      type: 'application/pdf',
    }).valid,
    true
  );

  assert.equal(
    validateUploadFile({
      name: 'vocab-pack.apkg',
      size: 2048,
      type: 'application/octet-stream',
    }).valid,
    true
  );

  // Dangerous executable / script / active web types must be rejected
  for (const badName of ['xss.svg', 'payload.html', 'run.exe', 'script.js', 'shell.sh']) {
    const res = validateUploadFile({
      name: badName,
      size: 1024,
      type: 'application/octet-stream',
    });
    assert.equal(res.valid, false, `${badName} must be blocked`);
  }

  // Path traversal rejected
  assert.equal(
    validateUploadFile({
      name: '../secret.pdf',
      size: 1024,
      type: 'application/pdf',
    }).valid,
    false
  );

  // Oversized (> 15 MB) rejected
  assert.equal(
    validateUploadFile({
      name: 'huge.pdf',
      size: MAX_FILE_SIZE_BYTES + 1,
      type: 'application/pdf',
    }).valid,
    false
  );

  // Safe storage path stays strictly scoped under userId with no traversal
  const path = buildSafeStoragePath('user-123', 'My JLPT N5 Notes (Final)!.pdf', 'tok1');
  assert.equal(path, 'user-123/tok1-my-jlpt-n5-notes-final.pdf');
  assert.equal(path.includes('..'), false);
});

test('External URL validation enforces HTTPS, blocks private hosts, and restricts YouTube links', () => {
  assert.equal(
    validateExternalUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'youtube_link').valid,
    true
  );
  assert.equal(
    validateExternalUrl('https://youtu.be/abc123', 'youtube_link').valid,
    true
  );
  assert.equal(
    validateExternalUrl('https://evil.example/watch?v=1', 'youtube_link').valid,
    false
  );

  // Block insecure schemes & SSRF/private targets
  for (const badUrl of [
    'http://example.com/guide',
    'javascript:alert(1)',
    'data:text/html,<h1>x</h1>',
    'https://localhost:3000/admin',
    'https://127.0.0.1/internal',
    'https://192.168.1.10/file.pdf',
    'https://169.254.169.254/latest/meta-data',
  ]) {
    assert.equal(
      validateExternalUrl(badUrl, 'website_link').valid,
      false,
      `${badUrl} must be rejected`
    );
  }
});

test('Pending resources NEVER appear publicly; visibility and moderation transitions enforce roles', () => {
  const pendingA = makeResource({ id: 'r-pending', uploaderId: 'user-a', status: 'pending' });
  const approvedA = makeResource({ id: 'r-approved', uploaderId: 'user-a', status: 'approved' });
  const rejectedA = makeResource({ id: 'r-rejected', uploaderId: 'user-a', status: 'rejected' });
  const removedA = makeResource({ id: 'r-removed', uploaderId: 'user-a', status: 'removed' });
  const all = [pendingA, approvedA, rejectedA, removedA];

  // Guest sees ONLY approved
  assert.deepEqual(
    filterVisibleResources(all, null, false).map((r) => r.id),
    ['r-approved']
  );

  // Another authenticated learner (user-b) sees ONLY approved
  assert.deepEqual(
    filterVisibleResources(all, 'user-b', false).map((r) => r.id),
    ['r-approved']
  );

  // Uploader (user-a) sees approved + own pending/rejected/removed
  assert.equal(filterVisibleResources(all, 'user-a', false).length, 4);

  // Moderator sees all items for review
  assert.equal(filterVisibleResources(all, 'mod-1', true).length, 4);

  // Ownership checks
  assert.equal(canManageResource(pendingA, 'user-a', false), true);
  assert.equal(canManageResource(pendingA, 'user-b', false), false);
  assert.equal(canManageResource(pendingA, 'mod-1', true), true);

  // Moderation authorization & required rejection reason
  assert.equal(canTransitionModerationStatus('user', 'pending', 'approved').valid, false);
  assert.equal(canTransitionModerationStatus('guest', 'pending', 'approved').valid, false);
  assert.equal(canTransitionModerationStatus('moderator', 'pending', 'approved').valid, true);
  assert.equal(canTransitionModerationStatus('moderator', 'pending', 'rejected', '').valid, false);
  assert.equal(
    canTransitionModerationStatus(
      'moderator',
      'pending',
      'rejected',
      'Contains scanned commercial textbook pages.'
    ).valid,
    true
  );
});

test('Submission validation requires valid metadata and file/link payload', () => {
  const validLink = validateResourceSubmission({
    title: 'Beginner Kanji Mnemonics Video',
    description: 'Step-by-step video walkthrough of the first 20 JLPT N5 Kanji.',
    category: 'youtube_lessons',
    level: 'N5',
    resourceType: 'youtube_link',
    language: 'English / Japanese',
    tags: ['kanji', 'n5'],
    externalUrl: 'https://www.youtube.com/watch?v=test123',
    licenseDeclaration: 'Public educational YouTube lesson shared with attribution.',
  });
  assert.equal(validLink.valid, true);

  // Missing file and missing URL for PDF should fail
  const missingPayload = validateResourceSubmission({
    title: 'Missing File Worksheet',
    description: 'Forgot to attach the PDF worksheet before clicking submit.',
    category: 'kanji_worksheets',
    level: 'N5',
    resourceType: 'pdf',
    language: 'English / Japanese',
    tags: ['kanji'],
    licenseDeclaration: 'Original work by uploader.',
  });
  assert.equal(missingPayload.valid, false);
});

test('SupabaseCommunityRepository forces pending status on upload and cleans up storage on DB error', async () => {
  const uploadedPaths: string[] = [];
  const removedPaths: string[] = [];
  let insertedStatus: string | undefined;

  const mockClient = {
    storage: {
      from: () => ({
        upload: async (path: string) => {
          uploadedPaths.push(path);
          return { error: null };
        },
        remove: async (paths: string[]) => {
          removedPaths.push(...paths);
          return { error: null };
        },
      }),
    },
    from: (table: string) => {
      assert.equal(table, 'community_resources');
      return {
        insert: (payload: Record<string, unknown>) => {
          insertedStatus = String(payload.status);
          return {
            select: () => ({
              single: async () => ({
                data: null,
                error: { message: 'Simulated RLS failure' },
              }),
            }),
          };
        },
      };
    },
  };

  const repo = new SupabaseCommunityRepository(mockClient as never);
  const fakeFile = {
    name: 'n5-study-sheet.pdf',
    size: 4096,
    type: 'application/pdf',
  } as unknown as File;

  const result = await repo.submitCommunityResource(
    'user-a',
    'Aiko',
    {
      title: 'JLPT N5 Verbs Cheat Sheet',
      description: 'Concise conjugation table for ru-verbs, u-verbs, and irregulars.',
      category: 'grammar_notes',
      level: 'N5',
      resourceType: 'pdf',
      language: 'English / Japanese',
      tags: ['verbs', 'n5'],
      licenseDeclaration: 'Original personal notes under CC BY 4.0',
    },
    fakeFile
  );

  assert.equal(insertedStatus, 'pending');
  assert.equal(uploadedPaths.length, 1);
  assert.ok(uploadedPaths[0].startsWith('user-a/'));
  assert.equal(removedPaths.length, 1, 'Orphaned storage object must be cleaned up on DB failure');
  assert.ok(result.error?.includes('Simulated RLS failure'));
});

test('Phase 7: classifyCommunityError and listApprovedResources distinguish missing schema, RLS, session expiry, and network failures', async () => {
  assert.equal(
    classifyCommunityError({ code: '42P01', message: 'relation "community_resources" does not exist' }).kind,
    'missing_schema'
  );
  assert.equal(
    classifyCommunityError({ code: 'PGRST205', message: 'Could not find the table public.community_resources in the schema cache' }).kind,
    'missing_schema'
  );
  // Regression check: permission denied mentioning table name must NOT be misclassified as missing_schema
  assert.equal(
    classifyCommunityError({ code: '42501', message: 'permission denied for table community_resources' }).kind,
    'permission_denied'
  );
  assert.equal(
    classifyCommunityError({ code: 'PGRST301', status: 401, message: 'JWT expired' }).kind,
    'session_expired'
  );
  assert.equal(
    classifyCommunityError({ message: 'TypeError: Failed to fetch' }).kind,
    'network_error'
  );

  // Unconfigured client reports not_configured honestly
  const unconfiguredRepo = new SupabaseCommunityRepository(null);
  const unconfiguredRes = await unconfiguredRepo.listApprovedResources();
  assert.equal(unconfiguredRes.liveDatabaseConnected, false);
  assert.equal(unconfiguredRes.errorKind, 'not_configured');

  // Permission-denied response on listApprovedResources keeps permission_denied kind
  const rlsClient = {
    from: () => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            range: async () => ({
              data: null,
              error: { code: '42501', message: 'permission denied for table community_resources' },
            }),
          }),
        }),
      }),
    }),
  };
  const rlsRepo = new SupabaseCommunityRepository(rlsClient as never);
  const rlsRes = await rlsRepo.listApprovedResources();
  assert.equal(rlsRes.liveDatabaseConnected, false);
  assert.equal(rlsRes.errorKind, 'permission_denied');
  assert.ok(rlsRes.setupNotice?.includes('Access denied'));
});

test('Phase 7: error-aware query methods surface DB failures while checkModeratorStatus fails closed', async () => {
  const failingClient = {
    from: () => {
      const chain = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        order: () => chain,
        limit: async () => ({
          data: null,
          error: { code: '42501', message: 'permission denied by policy' },
        }),
        maybeSingle: async () => ({
          data: null,
          error: { code: 'PGRST301', status: 401, message: 'JWT expired' },
        }),
        then: (resolve: (val: unknown) => void) =>
          resolve({
            data: null,
            error: { message: 'Failed to fetch' },
          }),
      };
      return chain;
    },
  };

  const repo = new SupabaseCommunityRepository(failingClient as never);

  const uploads = await repo.listMyUploadsResult('user-a');
  assert.deepEqual(uploads.data, []);
  assert.equal(uploads.errorKind, 'permission_denied');
  assert.ok(uploads.error);

  const modStatus = await repo.checkModeratorStatus('user-a');
  assert.equal(modStatus.isModerator, false, 'Moderator check must fail closed on error');
  assert.equal(modStatus.errorKind, 'session_expired');
  assert.ok(modStatus.error);

  const queue = await repo.listModerationQueueResult();
  assert.deepEqual(queue.data, []);
  assert.equal(queue.errorKind, 'permission_denied');

  const reports = await repo.listOpenReportsResult();
  assert.deepEqual(reports.data, []);
  assert.equal(reports.errorKind, 'permission_denied');

  const bookmarks = await repo.listMyBookmarkIdsResult('user-a');
  assert.deepEqual(bookmarks.data, []);
  assert.equal(bookmarks.errorKind, 'network_error');
});

test('Phase 7: submitCommunityResource skips DB insert on upload error and surfaces orphan cleanup failures', async () => {
  let dbInserted = false;
  const uploadFailClient = {
    storage: {
      from: () => ({
        upload: async () => ({ error: { message: 'Bucket missing' } }),
      }),
    },
    from: () => ({
      insert: () => {
        dbInserted = true;
        return { select: () => ({ single: async () => ({ data: null, error: null }) }) };
      },
    }),
  };

  const fakeFile = {
    name: 'notes.pdf',
    size: 1024,
    type: 'application/pdf',
  } as unknown as File;

  const submission = {
    title: 'N5 Kanji Summary',
    description: 'Compact review guide for the first 50 JLPT N5 kanji.',
    category: 'kanji_worksheets' as const,
    level: 'N5' as const,
    resourceType: 'pdf' as const,
    language: 'English / Japanese',
    tags: ['kanji'],
    licenseDeclaration: 'Original work under CC BY 4.0',
  };

  const uploadFailRepo = new SupabaseCommunityRepository(uploadFailClient as never);
  const uploadFailRes = await uploadFailRepo.submitCommunityResource(
    'user-a',
    'Aiko',
    submission,
    fakeFile
  );
  assert.equal(dbInserted, false);
  assert.ok(uploadFailRes.error?.includes('Bucket missing'));

  const cleanupFailClient = {
    storage: {
      from: () => ({
        upload: async () => ({ error: null }),
        remove: async () => ({ error: { message: 'Storage delete denied' } }),
      }),
    },
    from: () => ({
      insert: () => ({
        select: () => ({
          single: async () => ({ data: null, error: { message: 'DB insert rejected' } }),
        }),
      }),
    }),
  };

  const cleanupFailRepo = new SupabaseCommunityRepository(cleanupFailClient as never);
  const cleanupFailRes = await cleanupFailRepo.submitCommunityResource(
    'user-a',
    'Aiko',
    submission,
    fakeFile
  );
  assert.ok(cleanupFailRes.error?.includes('DB insert rejected'));
  assert.ok(cleanupFailRes.error?.includes('orphaned file cleanup failed'));
  assert.ok(cleanupFailRes.error?.includes('Storage delete denied'));
});

test('Phase 7: deleteOwnResource detects zero deleted rows and reports storage cleanup failures', async () => {
  let storageRemoveCalled = false;
  const zeroRowClient = {
    storage: {
      from: () => ({
        remove: async () => {
          storageRemoveCalled = true;
          return { error: null };
        },
      }),
    },
    from: () => ({
      delete: () => ({
        eq: () => ({
          eq: () => ({
            select: async () => ({ data: [], error: null }),
          }),
        }),
      }),
    }),
  };

  const resource = makeResource({ id: 'res-a', uploaderId: 'user-a' });
  const zeroRowRepo = new SupabaseCommunityRepository(zeroRowClient as never);
  const zeroRowRes = await zeroRowRepo.deleteOwnResource('user-b', resource);
  assert.ok(zeroRowRes.error?.includes('not deleted'));
  assert.equal(storageRemoveCalled, false, 'Must not delete storage object when DB row was not deleted');

  const partialCleanupClient = {
    storage: {
      from: () => ({
        remove: async () => ({ error: { message: 'Object locked' } }),
      }),
    },
    from: () => ({
      delete: () => ({
        eq: () => ({
          eq: () => ({
            select: async () => ({ data: [{ id: 'res-a' }], error: null }),
          }),
        }),
      }),
    }),
  };

  const partialRepo = new SupabaseCommunityRepository(partialCleanupClient as never);
  const partialRes = await partialRepo.deleteOwnResource('user-a', resource);
  assert.ok(partialRes.error?.includes('attached file cleanup failed'));
  assert.ok(partialRes.error?.includes('Object locked'));
});

test('Phase 7: reportResource, moderateResource, and resolveReport propagate errors and validate inputs', async () => {
  const errClient = {
    from: () => ({
      insert: async () => ({ error: { message: 'Report insert denied' } }),
    }),
    rpc: async (name: string) => ({
      data: null,
      error: { message: `${name} failed: not a moderator` },
    }),
  };

  const repo = new SupabaseCommunityRepository(errClient as never);

  const shortReport = await repo.reportResource('user-a', 'res-1', 'spam', 'short');
  assert.ok(shortReport.error?.includes('10 characters'));

  const dbReport = await repo.reportResource(
    'user-a',
    'res-1',
    'copyright',
    'This appears to be a scanned commercial textbook page.'
  );
  assert.ok(dbReport.error?.includes('Report insert denied'));

  const modErr = await repo.moderateResource('res-1', 'approved');
  assert.ok(modErr.error?.includes('moderate_community_resource failed'));

  const resolveErr = await repo.resolveReport('rep-1', 'dismissed', 'Reviewed');
  assert.ok(resolveErr.error?.includes('resolve_resource_report failed'));
});

test('Phase 7: getSignedDownloadUrl reports signing failure and absorbs rejected download counter RPC', async () => {
  const signFailClient = {
    storage: {
      from: () => ({
        createSignedUrl: async () => ({ data: null, error: { message: 'Access denied to pending object' } }),
      }),
    },
    rpc: async () => ({ data: null, error: null }),
  };

  const pendingResource = makeResource({ status: 'pending' });
  const signFailRepo = new SupabaseCommunityRepository(signFailClient as never);
  const signFailRes = await signFailRepo.getSignedDownloadUrl(pendingResource);
  assert.equal(signFailRes.url, undefined);
  assert.ok(signFailRes.error?.includes('Access denied to pending object'));

  let rpcCalled = false;
  const approvedWithRejectedRpcClient = {
    storage: {
      from: () => ({
        createSignedUrl: async () => ({
          data: { signedUrl: 'https://example.supabase.co/storage/v1/object/sign/ok?token=abc' },
          error: null,
        }),
      }),
    },
    rpc: () => {
      rpcCalled = true;
      return Promise.reject(new Error('Telemetry RPC offline'));
    },
  };

  const approvedResource = makeResource({ status: 'approved' });
  const okRepo = new SupabaseCommunityRepository(approvedWithRejectedRpcClient as never);
  const okRes = await okRepo.getSignedDownloadUrl(approvedResource);
  assert.equal(
    okRes.url,
    'https://example.supabase.co/storage/v1/object/sign/ok?token=abc'
  );
  assert.equal(okRes.error, undefined);
  assert.equal(rpcCalled, true);

  // Yield a microtask so any unhandled rejection would surface inside this test
  await Promise.resolve();
});

test('Phase 8: extension allowlist, forbidden list, edge-case filenames, and PostgREST search sanitizer hold strictly', () => {
  assert.deepEqual(
    [...ALLOWED_RESOURCE_EXTENSIONS],
    ['pdf', 'csv', 'txt', 'md', 'json', 'zip', 'apkg']
  );

  // All 7 allowed extensions succeed case-insensitively
  for (const ext of ALLOWED_RESOURCE_EXTENSIONS) {
    assert.equal(
      validateUploadFile({
        name: `STUDY_GUIDE.${ext.toUpperCase()}`,
        size: 1024,
        type: 'application/octet-stream',
      }).valid,
      true,
      `Allowed uppercase extension .${ext.toUpperCase()} should pass`
    );
  }

  // All 15 forbidden extensions are blocked even with octet-stream MIME
  for (const ext of FORBIDDEN_EXTENSIONS) {
    assert.equal(
      validateUploadFile({
        name: `payload.${ext}`,
        size: 1024,
        type: 'application/octet-stream',
      }).valid,
      false,
      `Forbidden extension .${ext} must be rejected`
    );
  }

  // Dotfile-only, trailing dot, missing extension, and double extension rejected
  for (const bad of ['.pdf', 'guide.pdf.', 'README', 'sheet.pdf.html', 'notes.tar.gz']) {
    assert.equal(
      validateUploadFile({
        name: bad,
        size: 1024,
        type: 'application/octet-stream',
      }).valid,
      false,
      `Edge-case filename "${bad}" must be rejected`
    );
  }

  // sanitizeCommunitySearchTerm blocks PostgREST OR/wildcard injection and enforces 100-char cap
  const injected = sanitizeCommunitySearchTerm('kanji,status.eq.pending(test)%_*\\');
  assert.equal(/[\%_,()*\\]/.test(injected), false);
  assert.equal(injected, 'kanji status.eq.pending test');
  assert.equal(sanitizeCommunitySearchTerm('a'.repeat(150)).length, 100);
});

