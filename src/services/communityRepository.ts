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

export interface CommunityLibraryLoadResult {
  resources: CommunityResource[];
  liveDatabaseConnected: boolean;
  hasMore?: boolean;
  setupNotice?: string;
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
      const missingTable =
        error.code === '42P01' ||
        error.message.toLowerCase().includes('community_resources');
      return {
        resources: [],
        liveDatabaseConnected: false,
        hasMore: false,
        setupNotice: missingTable
          ? 'Community Library tables are not provisioned in your Supabase project yet. Run SQL migrations 004, 005, and 006 in Supabase SQL Editor.'
          : error.message,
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

  async listMyUploads(userId: string): Promise<CommunityResource[]> {
    const client = this.getClient();
    if (!client || !userId) return [];

    const { data, error } = await client
      .from('community_resources')
      .select('*')
      .eq('uploader_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) return [];
    return ((data as CommunityResourceRow[]) ?? []).map(mapResourceRow);
  }

  async checkIsModerator(userId: string): Promise<boolean> {
    const client = this.getClient();
    if (!client || !userId) return false;

    const { data, error } = await client
      .from('community_moderators')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return false;
    return true;
  }

  async listModerationQueue(): Promise<CommunityResource[]> {
    const client = this.getClient();
    if (!client) return [];

    const { data, error } = await client
      .from('community_resources')
      .select('*')
      .in('status', ['pending', 'rejected', 'removed'])
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) return [];
    return ((data as CommunityResourceRow[]) ?? []).map(mapResourceRow);
  }

  async listOpenReports(): Promise<ResourceReportRecord[]> {
    const client = this.getClient();
    if (!client) return [];

    const { data, error } = await client
      .from('resource_reports')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) return [];
    return ((data as ResourceReportRow[]) ?? []).map(mapReportRow);
  }

  async listMyBookmarkIds(userId: string): Promise<string[]> {
    const client = this.getClient();
    if (!client || !userId) return [];

    const { data, error } = await client
      .from('resource_bookmarks')
      .select('resource_id')
      .eq('user_id', userId);

    if (error || !data) return [];
    return (data as { resource_id: string }[]).map((row) => row.resource_id);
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
      if (storagePath) {
        await client.storage.from(COMMUNITY_STORAGE_BUCKET).remove([storagePath]);
      }
      return { error: `Could not save resource metadata: ${insertError.message}` };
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

    const { error } = await client
      .from('community_resources')
      .delete()
      .eq('id', resource.id)
      .eq('uploader_id', userId);

    if (error) return { error: error.message };

    if (resource.storagePath) {
      await client.storage
        .from(COMMUNITY_STORAGE_BUCKET)
        .remove([resource.storagePath]);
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
        void client.rpc('increment_resource_download', {
          p_resource_id: resource.id,
        });
      }

      return { url: data.signedUrl };
    }

    if (resource.externalUrl) {
      if (client && resource.status === 'approved') {
        void client.rpc('increment_resource_download', {
          p_resource_id: resource.id,
        });
      }
      return { url: resource.externalUrl };
    }

    return { error: 'No downloadable file or external link is attached.' };
  }
}

export const communityRepository = new SupabaseCommunityRepository();
