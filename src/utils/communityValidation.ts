import type {
  CommunityResource,
  CommunityResourceCategory,
  CommunityResourceLevel,
  CommunityResourceType,
  ResourceModerationStatus,
  ResourceSubmissionInput,
} from '../types/community';

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_RESOURCE_EXTENSIONS = [
  'pdf',
  'csv',
  'txt',
  'md',
  'json',
  'zip',
  'apkg',
] as const;

export const FORBIDDEN_EXTENSIONS = [
  'html',
  'htm',
  'svg',
  'js',
  'mjs',
  'cjs',
  'ts',
  'exe',
  'dll',
  'bat',
  'cmd',
  'sh',
  'php',
  'ps1',
  'msi',
] as const;

export const ALLOWED_RESOURCE_MIME_TYPES = new Set<string>([
  'application/pdf',
  'text/csv',
  'text/plain',
  'text/markdown',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
  '', // Some OS/browsers omit MIME for .apkg or .md files; extension check still enforces safety
]);

export const VALID_CATEGORIES: CommunityResourceCategory[] = [
  'kana_guides',
  'kanji_worksheets',
  'grammar_notes',
  'vocabulary_lists',
  'jlpt_n5',
  'jlpt_n4',
  'jlpt_n3',
  'youtube_lessons',
  'listening_resources',
  'study_templates',
];

export const VALID_LEVELS: CommunityResourceLevel[] = [
  'Foundation',
  'N5',
  'N4',
  'N3',
  'N2',
  'N1',
  'General',
];

export const VALID_RESOURCE_TYPES: CommunityResourceType[] = [
  'pdf',
  'study_notes',
  'worksheet',
  'vocab_csv',
  'flashcard_deck',
  'youtube_link',
  'website_link',
  'other',
];

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function getFileExtension(fileName: string): string {
  const cleaned = fileName.trim().toLowerCase();
  const lastDot = cleaned.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === cleaned.length - 1) return '';
  return cleaned.slice(lastDot + 1);
}

export function validateUploadFile(file: FileLike): ValidationResult {
  if (!file || !file.name || !file.name.trim()) {
    return { valid: false, error: 'Please select a valid file to upload.' };
  }

  if (file.name.includes('..') || file.name.includes('/') || file.name.includes('\\')) {
    return { valid: false, error: 'File name contains invalid path characters.' };
  }

  const ext = getFileExtension(file.name);
  if ((FORBIDDEN_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      valid: false,
      error: `Files with .${ext} extension are blocked for learner safety.`,
    };
  }

  if (!(ALLOWED_RESOURCE_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file type ".${ext || 'unknown'}". Allowed: PDF, CSV, TXT, MD, JSON, ZIP, or Anki .apkg.`,
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, error: 'Selected file appears to be empty.' };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 15 MB upload limit. Please compress or split it.',
    };
  }

  const normalizedMime = (file.type || '').toLowerCase().trim();
  if (normalizedMime && !ALLOWED_RESOURCE_MIME_TYPES.has(normalizedMime)) {
    return {
      valid: false,
      error: `Unsupported MIME type "${normalizedMime}". Please upload a valid document, CSV, or deck archive.`,
    };
  }

  return { valid: true };
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  // Block RFC1918 & link-local IPv4 ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }

  return false;
}

export function validateExternalUrl(
  rawUrl: string,
  resourceType: CommunityResourceType
): ValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please provide an HTTPS resource URL.' };
  }

  if (trimmed.length > 1000) {
    return { valid: false, error: 'URL is too long (maximum 1,000 characters).' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Please enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only secure https:// links are allowed in the KOTO Community Library.',
    };
  }

  if (isPrivateOrLoopbackHost(parsed.hostname)) {
    return {
      valid: false,
      error: 'Local network or private IP addresses are not permitted.',
    };
  }

  if (resourceType === 'youtube_link') {
    const host = parsed.hostname.toLowerCase();
    const isYoutube =
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be';
    if (!isYoutube) {
      return {
        valid: false,
        error: 'YouTube Lesson links must point to youtube.com or youtu.be.',
      };
    }
  }

  return { valid: true };
}

export function buildSafeStoragePath(
  userId: string,
  originalFileName: string,
  uniqueToken?: string
): string {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const ext = getFileExtension(originalFileName) || 'bin';
  const baseName = originalFileName
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'resource';

  const token =
    uniqueToken?.replace(/[^a-zA-Z0-9_-]/g, '') ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return `${safeUser}/${token}-${baseName}.${ext}`;
}

export function sanitizeTags(tags: string[]): string[] {
  const cleaned: string[] = [];
  const seen = new Set<string>();
  for (const raw of tags) {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, '-').slice(0, 28);
    if (tag.length >= 2 && !seen.has(tag)) {
      seen.add(tag);
      cleaned.push(tag);
    }
    if (cleaned.length >= 8) break;
  }
  return cleaned;
}

export function isLinkOnlyResourceType(type: CommunityResourceType): boolean {
  return type === 'youtube_link' || type === 'website_link';
}

export function validateResourceSubmission(
  input: ResourceSubmissionInput,
  file?: FileLike | null
): ValidationResult {
  const title = input.title.trim();
  if (title.length < 3 || title.length > 140) {
    return { valid: false, error: 'Title must be between 3 and 140 characters.' };
  }

  const description = input.description.trim();
  if (description.length < 10 || description.length > 2000) {
    return {
      valid: false,
      error: 'Description must be between 10 and 2,000 characters.',
    };
  }

  if (!VALID_CATEGORIES.includes(input.category)) {
    return { valid: false, error: 'Please select a valid resource category.' };
  }

  if (!VALID_LEVELS.includes(input.level)) {
    return { valid: false, error: 'Please select a valid JLPT level.' };
  }

  if (!VALID_RESOURCE_TYPES.includes(input.resourceType)) {
    return { valid: false, error: 'Please select a valid resource type.' };
  }

  if (input.language.trim().length < 2 || input.language.trim().length > 60) {
    return { valid: false, error: 'Please specify the resource language.' };
  }

  if (
    input.licenseDeclaration.trim().length < 5 ||
    input.licenseDeclaration.trim().length > 240
  ) {
    return {
      valid: false,
      error:
        'Please confirm the rights / license declaration (at least 5 characters).',
    };
  }

  if (isLinkOnlyResourceType(input.resourceType)) {
    const urlCheck = validateExternalUrl(input.externalUrl ?? '', input.resourceType);
    if (!urlCheck.valid) return urlCheck;
  } else {
    const hasFile = Boolean(file);
    const hasUrl = Boolean(input.externalUrl && input.externalUrl.trim().length > 0);

    if (!hasFile && !hasUrl) {
      return {
        valid: false,
        error: 'Please attach a study file or provide an HTTPS link to the resource.',
      };
    }
    if (file) {
      const fileCheck = validateUploadFile(file);
      if (!fileCheck.valid) return fileCheck;
    }
    if (hasUrl) {
      const urlCheck = validateExternalUrl(input.externalUrl!, input.resourceType);
      if (!urlCheck.valid) return urlCheck;
    }
  }

  return { valid: true };
}

/**
 * Pure client-side mirror of PostgreSQL RLS visibility rules (used for filtering & testing).
 * Pending, rejected, and removed items are NEVER visible to guests or other learners.
 */
export function filterVisibleResources(
  resources: CommunityResource[],
  viewerUserId: string | null,
  isModerator: boolean
): CommunityResource[] {
  return resources.filter((item) => {
    if (item.status === 'approved') return true;
    if (isModerator) return true;
    if (viewerUserId && item.uploaderId === viewerUserId) return true;
    return false;
  });
}

export function canManageResource(
  resource: CommunityResource,
  viewerUserId: string | null,
  isModerator: boolean
): boolean {
  if (!viewerUserId || resource.isCuratedShowcase) return false;
  return isModerator || resource.uploaderId === viewerUserId;
}

export function canTransitionModerationStatus(
  actorRole: 'guest' | 'user' | 'moderator',
  _currentStatus: ResourceModerationStatus,
  nextStatus: ResourceModerationStatus,
  rejectionReason?: string
): ValidationResult {
  if (actorRole !== 'moderator') {
    return {
      valid: false,
      error: 'Only authorized moderators can approve, reject, or remove resources.',
    };
  }

  if (
    (nextStatus === 'rejected' || nextStatus === 'removed') &&
    (!rejectionReason || rejectionReason.trim().length < 5)
  ) {
    return {
      valid: false,
      error: 'Please provide a clear moderation reason (at least 5 characters).',
    };
  }

  return { valid: true };
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
