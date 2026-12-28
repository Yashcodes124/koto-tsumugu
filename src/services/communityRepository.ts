import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CommunityLibraryFilters,
  CommunityResource,
  ResourceModerationStatus,
  ResourceReportReason,
  ResourceReportRecord,
  ResourceReportStatus,
  ResourceSubmissionInput,
} from '../types/community';
import { supabase } from '../lib/supabaseClient';
import {
  buildSafeStoragePath,
  sanitizeTags,
  validateResourceSubmission,
} from '../utils/communityValidation';

export const COMMUNITY_STORAGE_BUCKET = 'community-resources';

interface CommunityResourceRow {
  id: string;
  uploader_id: string;
  uploader_name: string;
  title: string;
  description: string;
  category: CommunityResource['category'];
  level: CommunityResource['level'];
  resource_type: CommunityResource['resourceType'];
  language: string;
  tags: string[] | null;
  external_url: string | null;
  storage_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  source_attribution: string | null;
  license_declaration: string;
  status: ResourceModerationStatus;
  rejection_reason: string | null;
  editor_featured: boolean;
  approved_by: string | null;
  approved_at: string | null;
  bookmarks_count: number;
  downloads_count: number;
  created_at: string;
  updated_at: string;
}

interface ResourceReportRow {
  id: string;
  resource_id: string;
  reporter_id: string;
  reason: ResourceReportReason;
  details: string;
  status: ResourceReportStatus;
  reviewed_by: string | null;
  resolution_note: string | null;
  created_at: string;
  updated_at: string;
}

function mapResourceRow(row: CommunityResourceRow): CommunityResource {
  return {
    id: row.id,
    uploaderId: row.uploader_id,
    uploaderName: row.uploader_name,
    title: row.title,
    description: row.description,
    category: row.category,
    level: row.level,
    resourceType: row.resource_type,
    language: row.language,
    tags: Array.isArray(row.tags) ? row.tags : [],
    externalUrl: row.external_url,
    storagePath: row.storage_path,
    fileName: row.file_name,
    mimeType: row.mime_type,
    fileSizeBytes: row.file_size_bytes,
    sourceAttribution: row.source_attribution,
    licenseDeclaration: row.license_declaration,
    status: row.status,
    rejectionReason: row.rejection_reason,
    editorFeatured: Boolean(row.editor_featured),
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    bookmarksCount: row.bookmarks_count ?? 0,
    downloadsCount: row.downloads_count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReportRow(row: ResourceReportRow): ResourceReportRecord {
  return {
    id: row.id,
    resourceId: row.resource_id,
    reporterId: row.reporter_id,
    reason: row.reason,
    details: row.details,
    status: row.status,
    reviewedBy: row.reviewed_by,
    resolutionNote: row.resolution_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Escapes PostgREST filter/ILIKE special characters so user search input
 * cannot inject OR clauses or unintended wildcards.
 */
export function sanitizeCommunitySearchTerm(raw: string): string {
  return raw
    .trim()
    .slice(0, 100)
    .replace(/[%_,()*\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type CommunityErrorKind =
  | 'not_configured'
  | 'missing_schema'
  | 'session_expired'
  | 'permission_denied'
  | 'network_error'
  | 'unknown';

export interface ClassifiedCommunityError {
  kind: CommunityErrorKind;
  message: string;
  code?: string;
}

export interface CommunityDataResult<T> {
  data: T;
  error?: string;
  errorKind?: CommunityErrorKind;
}

export interface ModeratorCheckResult {
  isModerator: boolean;
  error?: string;
  errorKind?: CommunityErrorKind;
}

interface ErrorLike {
  code?: string | null;
  message?: string | null;
  status?: number | null;
}

/**
 * Classifies Supabase / PostgREST / Storage errors accurately so permission,
 * RLS, session-expiry, and network failures are never misreported as
 * missing tables or silently replaced with empty lists.
 */
export function classifyCommunityError(
  error: ErrorLike | null | undefined
): ClassifiedCommunityError {
  const code = typeof error?.code === 'string' ? error.code.trim() : undefined;
  const rawMessage =
    typeof error?.message === 'string' && error.message.trim().length > 0
      ? error.message.trim()
      : 'Unexpected Supabase error.';
  const msg = rawMessage.toLowerCase();
  const status = typeof error?.status === 'number' ? error.status : undefined;

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('schema cache')
  ) {
    return {
      kind: 'missing_schema',
      code,
      message:
        'Community Library tables are not provisioned in your Supabase project yet. Run SQL migrations 004, 005, and 006 in Supabase SQL Editor.',
    };
  }

  if (
    code === 'PGRST301' ||
    status === 401 ||
    msg.includes('jwt') ||
    msg.includes('session expired') ||
    msg.includes('not authenticated') ||
    msg.includes('invalid claim') ||
    msg.includes('token is expired')
  ) {
    return {
      kind: 'session_expired',
      code,
      message: 'Your session expired or could not be verified. Please sign in again.',
    };
  }

  if (
    code === '42501' ||
    status === 403 ||
    msg.includes('permission denied') ||
    msg.includes('row-level security') ||
    msg.includes('not authorized') ||
    msg.includes('forbidden')
  ) {
    return {
      kind: 'permission_denied',
      code,
      message: `Access denied by database policy: ${rawMessage}`,
    };
  }

  if (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('fetch failed') ||
    msg.includes('timeout') ||
    msg.includes('econnrefused')
  ) {
    return {
      kind: 'network_error',
      code,
      message: 'Network error while reaching Supabase. Check your connection and retry.',
    };
  }

  return {
    kind: 'unknown',
    code,
    message: rawMessage,
  };
}

function safeIncrementDownload(client: SupabaseClient, resourceId: string): void {
  try {
    const maybePromise = client.rpc('increment_resource_download', {
      p_resource_id: resourceId,
    });
    void Promise.resolve(maybePromise).catch(() => {
      // Non-fatal telemetry counter; signed URL or external link must still work.
    });
  } catch {
    // Synchronous mock/client throw must not block legitimate resource access.
  }
}

export interface CommunityLibraryLoadResult {
  resources: CommunityResource[];
  liveDatabaseConnected: boolean;
  hasMore?: boolean;
  setupNotice?: string;
  errorKind?: CommunityErrorKind;
}

export interface CommunityLibraryQueryOptions {
  limit?: number;
  offset?: number;
}

export const DEFAULT_COMMUNITY_PAGE_SIZE = 50;

export class SupabaseCommunityRepository {
  private readonly clientOverride?: SupabaseClient | null;

  constructor(clientOverride?: SupabaseClient | null) {
    this.clientOverride = clientOverride;
  }

  private getClient(): SupabaseClient | null {
    if (this.clientOverride !== undefined) return this.clientOverride;
    return supabase;
  }

  async listApprovedResources(
    filters?: Partial<CommunityLibraryFilters>,
    options?: CommunityLibraryQueryOptions
  ): Promise<CommunityLibraryLoadResult> {
    const client = this.getClient();
    if (!client) {
      return {
        resources: [],
        liveDatabaseConnected: false,
        hasMore: false,
        errorKind: 'not_configured',
        setupNotice:
          'Configure VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY and run SQL migrations 004–006 to enable live community uploads.',
      };
    }

    const limit = Math.min(
      Math.max(1, options?.limit ?? DEFAULT_COMMUNITY_PAGE_SIZE),
      100
    );
    const offset = Math.max(0, options?.offset ?? 0);

    let query = client
      .from('community_resources')
      .select('*')
      .eq('status', 'approved');

    if (filters?.category && filters.category !== 'all') {
      query = query.eq('category', filters.category);
    }
    if (filters?.level && filters.level !== 'all') {
      query = query.eq('level', filters.level);
    }
    if (filters?.resourceType && filters.resourceType !== 'all') {
      query = query.eq('resource_type', filters.resourceType);
    }
    if (filters?.tab === 'featured') {
      query = query.eq('editor_featured', true);
    }
    if (filters?.search) {
      const cleaned = sanitizeCommunitySearchTerm(filters.search);
      if (cleaned.length > 0) {
        // Note: Uses case-insensitive substring matching (ILIKE) on title/description.
        // Server-side GIN FTS requires an RPC proposal (see docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md).
        query = query.or(
          `title.ilike.%${cleaned}%,description.ilike.%${cleaned}%`
        );
      }
    }

    if (filters?.tab === 'popular') {
      query = query
        .order('bookmarks_count', { ascending: false })
        .order('downloads_count', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    // Fetch one extra row to determine hasMore honestly without a separate COUNT query
    const { data, error } = await query.range(offset, offset + limit);
    if (error) {
      const classified = classifyCommunityError(error);
      return {
        resources: [],
        liveDatabaseConnected: false,
        hasMore: false,
        errorKind: classified.kind,
        setupNotice: classified.message,
      };
    }

    const rows = (data as CommunityResourceRow[]) ?? [];
    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;

    return {
      resources: slice.map(mapResourceRow),
      liveDatabaseConnected: true,
      hasMore,
    };
  }

  async listMyUploadsResult(
    userId: string
  ): Promise<CommunityDataResult<CommunityResource[]>> {
    const client = this.getClient();
    if (!client) {
      return { data: [], errorKind: 'not_configured', error: 'Supabase is not configured.' };
    }
    if (!userId) return { data: [] };

    const { data, error } = await client
      .from('community_resources')
      .select('*')
      .eq('uploader_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      const classified = classifyCommunityError(error);
      return { data: [], error: classified.message, errorKind: classified.kind };
    }
    return { data: ((data as CommunityResourceRow[]) ?? []).map(mapResourceRow) };
  }

  async listMyUploads(userId: string): Promise<CommunityResource[]> {
    const result = await this.listMyUploadsResult(userId);
    return result.data;
  }

  async checkModeratorStatus(userId: string): Promise<ModeratorCheckResult> {
    const client = this.getClient();
    if (!client) {
      return {
        isModerator: false,
        errorKind: 'not_configured',
        error: 'Supabase is not configured.',
      };
    }
    if (!userId) return { isModerator: false };

    const { data, error } = await client
      .from('community_moderators')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      const classified = classifyCommunityError(error);
      // Fail closed while surfacing the error explicitly instead of silently reporting non-moderator.
      return {
        isModerator: false,
        error: classified.message,
        errorKind: classified.kind,
      };
    }

    return { isModerator: Boolean(data) };
  }

  async checkIsModerator(userId: string): Promise<boolean> {
    const result = await this.checkModeratorStatus(userId);
    return result.isModerator;
  }

  async listModerationQueueResult(): Promise<CommunityDataResult<CommunityResource[]>> {
    const client = this.getClient();
    if (!client) {
      return { data: [], errorKind: 'not_configured', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('community_resources')
      .select('*')
      .in('status', ['pending', 'rejected', 'removed'])
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) {
      const classified = classifyCommunityError(error);
      return { data: [], error: classified.message, errorKind: classified.kind };
    }
    return { data: ((data as CommunityResourceRow[]) ?? []).map(mapResourceRow) };
  }

  async listModerationQueue(): Promise<CommunityResource[]> {
    const result = await this.listModerationQueueResult();
    return result.data;
  }

  async listOpenReportsResult(): Promise<CommunityDataResult<ResourceReportRecord[]>> {
    const client = this.getClient();
    if (!client) {
      return { data: [], errorKind: 'not_configured', error: 'Supabase is not configured.' };
    }

    const { data, error } = await client
      .from('resource_reports')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) {
      const classified = classifyCommunityError(error);
      return { data: [], error: classified.message, errorKind: classified.kind };
    }
    return { data: ((data as ResourceReportRow[]) ?? []).map(mapReportRow) };
  }

  async listOpenReports(): Promise<ResourceReportRecord[]> {
    const result = await this.listOpenReportsResult();
    return result.data;
  }

  async listMyBookmarkIdsResult(
    userId: string
  ): Promise<CommunityDataResult<string[]>> {
    const client = this.getClient();
    if (!client) {
      return { data: [], errorKind: 'not_configured', error: 'Supabase is not configured.' };
    }
    if (!userId) return { data: [] };

    const { data, error } = await client
      .from('resource_bookmarks')
      .select('resource_id')
      .eq('user_id', userId);

    if (error) {
      const classified = classifyCommunityError(error);
      return { data: [], error: classified.message, errorKind: classified.kind };
    }
    return {
      data: ((data as { resource_id: string }[]) ?? []).map((row) => row.resource_id),
    };
  }

  async listMyBookmarkIds(userId: string): Promise<string[]> {
    const result = await this.listMyBookmarkIdsResult(userId);
    return result.data;
  }

  async toggleBookmark(
    userId: string,
    resourceId: string,
    currentlyBookmarked: boolean
  ): Promise<{ bookmarked: boolean; error?: string }> {
    const client = this.getClient();
    if (!client) {
      return {
        bookmarked: currentlyBookmarked,
        error: 'Supabase is not configured.',
      };
    }

    if (currentlyBookmarked) {
      const { error } = await client
        .from('resource_bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('resource_id', resourceId);
      if (error) return { bookmarked: true, error: error.message };
      return { bookmarked: false };
    }

    const { error } = await client
      .from('resource_bookmarks')
      .insert({ user_id: userId, resource_id: resourceId });
    if (error) return { bookmarked: false, error: error.message };
    return { bookmarked: true };
  }

  async submitCommunityResource(
    userId: string,
    uploaderName: string,
    input: ResourceSubmissionInput,
    file: File | null,
    onProgress?: (percent: number) => void
  ): Promise<{ resource?: CommunityResource; error?: string }> {
    const client = this.getClient();
    if (!client) {
      return {
        error:
          'Supabase is not configured. Connect your Supabase project and apply migrations 004–006 first.',
      };
    }

    const validation = validateResourceSubmission(input, file);
    if (!validation.valid) {
      return { error: validation.error };
    }

    let storagePath: string | null = null;
    onProgress?.(15);

    if (file) {
      storagePath = buildSafeStoragePath(userId, file.name);
      onProgress?.(35);
      const { error: uploadError } = await client.storage
        .from(COMMUNITY_STORAGE_BUCKET)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type || 'application/octet-stream',
        });

      if (uploadError) {
        return {
          error: `File upload failed: ${uploadError.message}. Verify migration 006 created the private "community-resources" Storage bucket.`,
        };
      }
      onProgress?.(75);
    }

    const cleanTags = sanitizeTags(input.tags);
    const payload = {
      uploader_id: userId,
      uploader_name: uploaderName.trim().slice(0, 80) || 'KOTO Learner',
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      level: input.level,
      resource_type: input.resourceType,
      language: input.language.trim() || 'English / Japanese',
      tags: cleanTags,
      external_url: input.externalUrl?.trim() ? input.externalUrl.trim() : null,
      storage_path: storagePath,
      file_name: file ? file.name.slice(0, 220) : null,
      mime_type: file ? file.type || 'application/octet-stream' : null,
      file_size_bytes: file ? file.size : null,
      source_attribution: input.sourceAttribution?.trim()
        ? input.sourceAttribution.trim().slice(0, 300)
        : null,
      license_declaration: input.licenseDeclaration.trim().slice(0, 240),
      // Explicitly pending; PostgreSQL trigger & RLS also enforce this server-side
      status: 'pending' as const,
      editor_featured: false,
    };

    const { data, error: insertError } = await client
      .from('community_resources')
      .insert(payload)
      .select('*')
      .single();

    if (insertError) {
      // Clean up orphaned Storage file if DB insert failed
      let cleanupWarning = '';
      if (storagePath) {
        try {
          const { error: cleanupError } = await client.storage
            .from(COMMUNITY_STORAGE_BUCKET)
            .remove([storagePath]);
          if (cleanupError) {
            cleanupWarning = ` Warning: orphaned file cleanup failed (${cleanupError.message}). Path: ${storagePath}`;
          }
        } catch (err) {
          const reason = err instanceof Error ? err.message : 'unexpected cleanup error';
          cleanupWarning = ` Warning: orphaned file cleanup failed (${reason}). Path: ${storagePath}`;
        }
      }
      const classified = classifyCommunityError(insertError);
      return {
        error: `Could not save resource metadata: ${classified.message}${cleanupWarning}`,
      };
    }

    onProgress?.(100);
    return { resource: mapResourceRow(data as CommunityResourceRow) };
  }

  async deleteOwnResource(
    userId: string,
    resource: CommunityResource
  ): Promise<{ error?: string }> {
    const client = this.getClient();
    if (!client) return { error: 'Supabase is not configured.' };

    const { data, error } = await client
      .from('community_resources')
      .delete()
      .eq('id', resource.id)
      .eq('uploader_id', userId)
      .select('id');

    if (error) {
      return { error: classifyCommunityError(error).message };
    }

    if (!data || (Array.isArray(data) && data.length === 0)) {
      return {
        error:
          'Resource was not deleted. It may have already been removed or you may not have permission to delete it.',
      };
    }

    if (resource.storagePath) {
      try {
        const { error: storageError } = await client.storage
          .from(COMMUNITY_STORAGE_BUCKET)
          .remove([resource.storagePath]);
        if (storageError) {
          return {
            error: `Resource record was deleted, but attached file cleanup failed (${storageError.message}). Please report this to a moderator.`,
          };
        }
      } catch (err) {
        const reason = err instanceof Error ? err.message : 'unexpected storage error';
        return {
          error: `Resource record was deleted, but attached file cleanup failed (${reason}). Please report this to a moderator.`,
        };
      }
    }
    return {};
  }

  async reportResource(
    userId: string,
    resourceId: string,
    reason: ResourceReportReason,
    details: string
  ): Promise<{ error?: string }> {
    const client = this.getClient();
    if (!client) return { error: 'Supabase is not configured.' };
    if (details.trim().length < 10) {
      return { error: 'Please explain the issue in at least 10 characters.' };
    }

    const { error } = await client.from('resource_reports').insert({
      resource_id: resourceId,
      reporter_id: userId,
      reason,
      details: details.trim().slice(0, 1500),
      status: 'open',
    });

    if (error) return { error: error.message };
    return {};
  }

  async moderateResource(
    resourceId: string,
    nextStatus: ResourceModerationStatus,
    rejectionReason?: string,
    editorFeatured?: boolean
  ): Promise<{ resource?: CommunityResource; error?: string }> {
    const client = this.getClient();
    if (!client) return { error: 'Supabase is not configured.' };

    const { data, error } = await client.rpc('moderate_community_resource', {
      p_resource_id: resourceId,
      p_new_status: nextStatus,
      p_rejection_reason: rejectionReason?.trim() || null,
      p_editor_featured:
        typeof editorFeatured === 'boolean' ? editorFeatured : null,
    });

    if (error) return { error: error.message };
    return { resource: mapResourceRow(data as CommunityResourceRow) };
  }

  async resolveReport(
    reportId: string,
    status: Exclude<ResourceReportStatus, 'open'>,
    resolutionNote?: string
  ): Promise<{ error?: string }> {
    const client = this.getClient();
    if (!client) return { error: 'Supabase is not configured.' };

    const { error } = await client.rpc('resolve_resource_report', {
      p_report_id: reportId,
      p_status: status,
      p_resolution_note: resolutionNote?.trim() || null,
    });

    if (error) return { error: error.message };
    return {};
  }

  async getSignedDownloadUrl(
    resource: CommunityResource
  ): Promise<{ url?: string; error?: string }> {
    if (resource.isCuratedShowcase && resource.externalUrl) {
      return { url: resource.externalUrl };
    }

    const client = this.getClient();
    if (resource.storagePath) {
      if (!client) return { error: 'Supabase is not configured.' };
      const { data, error } = await client.storage
        .from(COMMUNITY_STORAGE_BUCKET)
        .createSignedUrl(resource.storagePath, 300);

      if (error || !data?.signedUrl) {
        return {
          error:
            error?.message ||
            'Unable to generate secure download link for this file.',
        };
      }

      if (resource.status === 'approved') {
        safeIncrementDownload(client, resource.id);
      }

      return { url: data.signedUrl };
    }

    if (resource.externalUrl) {
      if (client && resource.status === 'approved') {
        safeIncrementDownload(client, resource.id);
      }
      return { url: resource.externalUrl };
    }

    return { error: 'No downloadable file or external link is attached.' };
  }
}

export const communityRepository = new SupabaseCommunityRepository();
