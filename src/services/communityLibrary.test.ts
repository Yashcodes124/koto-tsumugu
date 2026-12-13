import assert from 'node:assert/strict';
import test from 'node:test';
import type { CommunityResource } from '../types/community';
import {
  buildSafeStoragePath,
  canManageResource,
  canTransitionModerationStatus,
  filterVisibleResources,
  MAX_FILE_SIZE_BYTES,
  validateExternalUrl,
  validateResourceSubmission,
  validateUploadFile,
} from '../utils/communityValidation';
import { SupabaseCommunityRepository } from './communityRepository';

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
