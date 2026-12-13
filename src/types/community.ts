export type CommunityResourceCategory =
  | 'kana_guides'
  | 'kanji_worksheets'
  | 'grammar_notes'
  | 'vocabulary_lists'
  | 'jlpt_n5'
  | 'jlpt_n4'
  | 'jlpt_n3'
  | 'youtube_lessons'
  | 'listening_resources'
  | 'study_templates';

export type CommunityResourceLevel =
  | 'Foundation'
  | 'N5'
  | 'N4'
  | 'N3'
  | 'N2'
  | 'N1'
  | 'General';

export type CommunityResourceType =
  | 'pdf'
  | 'study_notes'
  | 'worksheet'
  | 'vocab_csv'
  | 'flashcard_deck'
  | 'youtube_link'
  | 'website_link'
  | 'other';

export type ResourceModerationStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'removed';

export type ResourceReportReason =
  | 'copyright'
  | 'inappropriate'
  | 'broken_link'
  | 'inaccurate_japanese'
  | 'spam'
  | 'other';

export type ResourceReportStatus =
  | 'open'
  | 'reviewed'
  | 'dismissed'
  | 'actioned';

export type CommunityLibraryTab =
  | 'recent'
  | 'popular'
  | 'featured'
  | 'saved'
  | 'my_uploads'
  | 'moderation';

export interface CommunityResource {
  id: string;
  uploaderId: string;
  uploaderName: string;
  title: string;
  description: string;
  category: CommunityResourceCategory;
  level: CommunityResourceLevel;
  resourceType: CommunityResourceType;
  language: string;
  tags: string[];
  externalUrl: string | null;
  storagePath: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  sourceAttribution: string | null;
  licenseDeclaration: string;
  status: ResourceModerationStatus;
  rejectionReason: string | null;
  editorFeatured: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  bookmarksCount: number;
  downloadsCount: number;
  createdAt: string;
  updatedAt: string;
  /** True only for bundled editorial starter references clearly labeled in the UI */
  isCuratedShowcase?: boolean;
}

export interface ResourceSubmissionInput {
  title: string;
  description: string;
  category: CommunityResourceCategory;
  level: CommunityResourceLevel;
  resourceType: CommunityResourceType;
  language: string;
  tags: string[];
  externalUrl?: string;
  sourceAttribution?: string;
  licenseDeclaration: string;
}

export interface ResourceReportRecord {
  id: string;
  resourceId: string;
  reporterId: string;
  reason: ResourceReportReason;
  details: string;
  status: ResourceReportStatus;
  reviewedBy: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityLibraryFilters {
  search: string;
  category: CommunityResourceCategory | 'all';
  level: CommunityResourceLevel | 'all';
  resourceType: CommunityResourceType | 'all';
  tab: CommunityLibraryTab;
}
