import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookMarked,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Filter,
  FolderHeart,
  Info,
  Library,
  LogIn,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type {
  CommunityLibraryTab,
  CommunityResource,
  CommunityResourceCategory,
  CommunityResourceLevel,
  CommunityResourceType,
  ResourceReportRecord,
} from '../../types/community';
import {
  COMMUNITY_CATEGORIES,
  CURATED_SHOWCASE_RESOURCES,
  RESOURCE_TYPE_META,
} from '../../data/communityResources';
import { GENERATED_ASSETS } from '../../data/assets';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { communityRepository } from '../../services/communityRepository';
import { ResourceUploadModal } from '../library/ResourceUploadModal';
import { ResourceDetailModal } from '../library/ResourceDetailModal';
import { ModerationQueuePanel } from '../library/ModerationQueuePanel';

interface CommunityLibraryViewProps {
  authUser: { id: string; email?: string | null; displayName: string } | null;
  onOpenAuthModal: () => void;
}

const LEVEL_FILTERS: (CommunityResourceLevel | 'all')[] = [
  'all',
  'Foundation',
  'N5',
  'N4',
  'N3',
  'N2',
  'N1',
  'General',
];

const TYPE_FILTERS: (CommunityResourceType | 'all')[] = [
  'all',
  'pdf',
  'study_notes',
  'worksheet',
  'vocab_csv',
  'flashcard_deck',
  'youtube_link',
  'website_link',
  'other',
];

export const CommunityLibraryView: React.FC<CommunityLibraryViewProps> = ({
  authUser,
  onOpenAuthModal,
}) => {
  const [activeTab, setActiveTab] = useState<CommunityLibraryTab>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    CommunityResourceCategory | 'all'
  >('all');
  const [levelFilter, setLevelFilter] = useState<CommunityResourceLevel | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<CommunityResourceType | 'all'>('all');

  const [liveResources, setLiveResources] = useState<CommunityResource[]>([]);
  const [myUploads, setMyUploads] = useState<CommunityResource[]>([]);
  const [moderationQueue, setModerationQueue] = useState<CommunityResource[]>([]);
  const [openReports, setOpenReports] = useState<ResourceReportRecord[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<Set<string>>(new Set());
  const [isModerator, setIsModerator] = useState(false);

  const [liveConnected, setLiveConnected] = useState(false);
  const [setupNotice, setSetupNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [activeResource, setActiveResource] = useState<CommunityResource | null>(null);

  const refreshLibrary = useCallback(async () => {
    setLoading(true);
    const approvedRes = await communityRepository.listApprovedResources();
    setLiveResources(approvedRes.resources);
    setLiveConnected(approvedRes.liveDatabaseConnected);
    setSetupNotice(approvedRes.setupNotice ?? null);

    if (authUser?.id && approvedRes.liveDatabaseConnected) {
      const [uploads, savedIds, modFlag] = await Promise.all([
        communityRepository.listMyUploads(authUser.id),
        communityRepository.listMyBookmarkIds(authUser.id),
        communityRepository.checkIsModerator(authUser.id),
      ]);
      setMyUploads(uploads);
      setBookmarkIds(new Set(savedIds));
      setIsModerator(modFlag);

      if (modFlag) {
        const [queue, reports] = await Promise.all([
          communityRepository.listModerationQueue(),
          communityRepository.listOpenReports(),
        ]);
        setModerationQueue(queue);
        setOpenReports(reports);
      } else {
        setModerationQueue([]);
        setOpenReports([]);
      }
    } else {
      setMyUploads([]);
      setBookmarkIds(new Set());
      setIsModerator(false);
      setModerationQueue([]);
      setOpenReports([]);
    }

    setLoading(false);
  }, [authUser?.id]);

  useEffect(() => {
    void refreshLibrary();
  }, [refreshLibrary]);

  // Combine approved live Supabase resources with clearly marked curated editorial starter references
  const catalogResources = useMemo(() => {
    return [...liveResources, ...CURATED_SHOWCASE_RESOURCES];
  }, [liveResources]);

  const filteredResources = useMemo(() => {
    let source: CommunityResource[];

    if (activeTab === 'my_uploads') {
      source = myUploads;
    } else if (activeTab === 'saved') {
      source = catalogResources.filter((r) => bookmarkIds.has(r.id));
    } else if (activeTab === 'featured') {
      source = catalogResources.filter((r) => r.editorFeatured);
    } else {
      source = catalogResources;
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = source.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (typeFilter !== 'all' && item.resourceType !== typeFilter) return false;
      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.uploaderName,
          item.level,
          item.sourceAttribution ?? '',
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (activeTab === 'popular') {
      return [...filtered].sort(
        (a, b) =>
          b.bookmarksCount * 2 + b.downloadsCount - (a.bookmarksCount * 2 + a.downloadsCount)
      );
    }

    return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [
    activeTab,
    bookmarkIds,
    catalogResources,
    categoryFilter,
    levelFilter,
    myUploads,
    searchQuery,
    typeFilter,
  ]);

  const handleUploadClick = () => {
    if (!authUser) {
      onOpenAuthModal();
      return;
    }
    setShowUploadModal(true);
  };

  const handleToggleBookmark = async (resource: CommunityResource) => {
    if (resource.isCuratedShowcase) {
      setBookmarkIds((prev) => {
        const next = new Set(prev);
        if (next.has(resource.id)) next.delete(resource.id);
        else next.add(resource.id);
        return next;
      });
      return;
    }

    if (!authUser) {
      onOpenAuthModal();
      return;
    }

    const currentlySaved = bookmarkIds.has(resource.id);
    const result = await communityRepository.toggleBookmark(
      authUser.id,
      resource.id,
      currentlySaved
    );

    if (result.error) {
      setToastMessage(result.error);
      return;
    }

    setBookmarkIds((prev) => {
      const next = new Set(prev);
      if (result.bookmarked) next.add(resource.id);
      else next.delete(resource.id);
      return next;
    });

    setLiveResources((prev) =>
      prev.map((item) =>
        item.id === resource.id
          ? {
              ...item,
              bookmarksCount: Math.max(
                0,
                item.bookmarksCount + (result.bookmarked ? 1 : -1)
              ),
            }
          : item
      )
    );
  };

  const handleSubmittedResource = (resource: CommunityResource) => {
    setShowUploadModal(false);
    setMyUploads((prev) => [resource, ...prev]);
    setActiveTab('my_uploads');
    setToastMessage(
      `"${resource.title}" was uploaded and placed in Pending Review. It will stay private until approved by a moderator.`
    );
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Illustrated Japanese Library Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] border-2 border-[#E7DCCD] bg-[#FFFDF8] shadow-sm">
        <div className="relative min-h-[248px] sm:min-h-[228px] w-full overflow-hidden flex flex-col justify-end">
          <img
            src={GENERATED_ASSETS.communityLibrary}
            alt="KOTO Community Study Library in a sunlit Japanese wooden study pavilion"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A2238]/92 via-[#1A2238]/62 to-[#1A2238]/25" />

          <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-start sm:items-end gap-3.5">
              <CompanionAvatar
                characterId="sora"
                mood="happy"
                size="md"
                className="shrink-0 ring-2 ring-white"
              />
              <div className="text-white min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#E5484D] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    <Library className="w-3 h-3" /> KOTO Community Library
                  </span>
                  <span className="font-jp text-xs font-bold text-[#FDE68A]">
                    みんなの日本語図書館
                  </span>
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                  Shared Japanese Study Library
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-white/92 mt-1 leading-snug">
                  Discover moderated Kana sheets, Kanji guides, grammar notes, JLPT packs &amp; videos.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleUploadClick}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E5484D] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_4px_0_#991B1B] active:translate-y-0.5 shrink-0 cursor-pointer"
            >
              {authUser ? (
                <>
                  <Upload className="w-4 h-4" /> Upload Resource
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Sign In to Upload
                </>
              )}
            </button>
          </div>
        </div>

        {/* Discovery Navigation Tabs */}
        <div className="px-4 sm:px-5 py-3 bg-[#FAF4E8] border-t border-[#E7DCCD] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'recent', label: 'Recently Uploaded', icon: Clock },
                { id: 'popular', label: 'Popular', icon: TrendingUp },
                { id: 'featured', label: 'Editor Approved', icon: Sparkles },
                { id: 'saved', label: `Saved (${bookmarkIds.size})`, icon: FolderHeart },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1A2238] text-white shadow-xs'
                      : 'bg-white border border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}

            {authUser && (
              <button
                type="button"
                onClick={() => setActiveTab('my_uploads')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  activeTab === 'my_uploads'
                    ? 'bg-[#1A2238] text-white shadow-xs'
                    : 'bg-white border border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                My Uploads ({myUploads.length})
              </button>
            )}

            {isModerator && (
              <button
                type="button"
                onClick={() => setActiveTab('moderation')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  activeTab === 'moderation'
                    ? 'bg-[#4338CA] text-white shadow-xs'
                    : 'bg-[#EEF2FF] border border-[#C7D2FE] text-[#4338CA]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Moderation ({moderationQueue.filter((q) => q.status === 'pending').length})
              </button>
            )}
          </div>

          <span className="text-[11px] font-bold text-[#64748B]">
            {liveConnected
              ? `${liveResources.length} live approved · ${CURATED_SHOWCASE_RESOURCES.length} editorial references`
              : `${CURATED_SHOWCASE_RESOURCES.length} editorial references`}
          </span>
        </div>
      </section>

      {/* Transparent Setup / Moderation Readiness Notice */}
      {setupNotice && (
        <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#FDE68A] px-4 py-3 flex items-start gap-3 text-xs text-[#92400E]">
          <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Live Community Uploads Setup:</strong> {setupNotice} Curated editorial
            references remain browsable below while your database migrations are applied.
          </p>
        </div>
      )}

      {toastMessage && (
        <div className="rounded-2xl bg-[#ECFDF5] border-2 border-[#86EFAC] px-4 py-3 flex items-center justify-between gap-3 text-xs font-extrabold text-[#166534]">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-[#15803D] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Moderation Queue View */}
      {activeTab === 'moderation' && isModerator ? (
        <ModerationQueuePanel
          queue={moderationQueue}
          reports={openReports}
          onPreview={(res) => setActiveResource(res)}
          onRefresh={() => void refreshLibrary()}
        />
      ) : (
        <>
          {/* Search & Multi-Facet Filter Bar */}
          <section className="rounded-[24px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guides, Kanji sheets, grammar notes, JLPT N5–N3..."
                  className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] pl-10 pr-3.5 py-2 text-sm font-semibold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by JLPT level"
                  value={levelFilter}
                  onChange={(e) =>
                    setLevelFilter(e.target.value as CommunityResourceLevel | 'all')
                  }
                  className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
                >
                  {LEVEL_FILTERS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl === 'all' ? 'All Levels (Foundation–N1)' : `Level: ${lvl}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter by resource type"
                  value={typeFilter}
                  onChange={(e) =>
                    setTypeFilter(e.target.value as CommunityResourceType | 'all')
                  }
                  className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
                >
                  {TYPE_FILTERS.map((t) => (
                    <option key={t} value={t}>
                      {t === 'all' ? 'All Formats' : RESOURCE_TYPE_META[t].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category Strip (All 10 Categories) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#64748B] shrink-0 mr-1">
                <Filter className="w-3.5 h-3.5" /> Topics:
              </span>
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold shrink-0 transition-colors cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'bg-[#E5484D] text-white'
                    : 'bg-[#FAF4E8] border border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                }`}
              >
                All Categories
              </button>
              {COMMUNITY_CATEGORIES.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E5484D] text-white'
                        : 'bg-[#FAF4E8] border border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Resource Cards Grid */}
          {loading ? (
            <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-10 text-center text-sm font-bold text-[#64748B]">
              Loading KOTO Community Library...
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-8 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FAF4E8] text-[#64748B] flex items-center justify-center">
                <BookMarked className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-[#1A2238]">
                {activeTab === 'saved'
                  ? 'No saved resources yet'
                  : activeTab === 'my_uploads'
                    ? 'You have not uploaded any resources yet'
                    : 'No matching resources found'}
              </h3>
              <p className="text-xs font-semibold text-[#64748B] max-w-md mx-auto">
                {activeTab === 'my_uploads'
                  ? 'Share your Japanese study notes, Kanji worksheets, or favorite YouTube lessons with fellow KOTO learners.'
                  : 'Try clearing one of your active filters or search terms.'}
              </p>
              <div className="flex justify-center gap-2">
                {activeTab === 'my_uploads' ? (
                  <button
                    type="button"
                    onClick={handleUploadClick}
                    className="rounded-2xl bg-[#E5484D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Upload First Resource
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                      setLevelFilter('all');
                      setTypeFilter('all');
                    }}
                    className="rounded-2xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredResources.map((item) => {
                const cat = COMMUNITY_CATEGORIES.find((c) => c.id === item.category);
                const typeInfo = RESOURCE_TYPE_META[item.resourceType];
                const saved = bookmarkIds.has(item.id);
                const statusBadge =
                  item.status === 'pending'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : item.status === 'rejected' || item.status === 'removed'
                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                      : null;

                return (
                  <article
                    key={item.id}
                    className="rounded-[24px] bg-[#FFFDF8] border-2 border-[#E7DCCD] hover:border-[#0284C7] p-4 flex flex-col justify-between gap-3 transition-all shadow-xs"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-lg bg-[#1A2238] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {item.level}
                          </span>
                          <span className="rounded-lg bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-extrabold text-[#0369A1]">
                            {typeInfo.shortLabel}
                          </span>
                          {item.editorFeatured && (
                            <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                              <Sparkles className="w-2.5 h-2.5" /> Editor Pick
                            </span>
                          )}
                          {statusBadge && (
                            <span
                              className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold capitalize ${statusBadge}`}
                            >
                              {item.status === 'pending' ? 'Pending Review' : item.status}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleToggleBookmark(item)}
                          aria-label={saved ? 'Remove bookmark' : 'Save resource'}
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                            saved
                              ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                              : 'bg-[#FAF4E8] border-[#E7DCCD] text-[#64748B] hover:text-[#1A2238]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold text-[#0284C7]">
                          {cat?.label ?? item.category}
                        </p>
                        <h3 className="text-base font-extrabold text-[#1A2238] leading-snug mt-0.5 line-clamp-2">
                          {item.title}
                        </h3>
                      </div>

                      <p className="text-xs font-medium text-[#475569] line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>

                      {item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg bg-[#FAF4E8] px-2 py-0.5 text-[10px] font-bold text-[#64748B]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#EFE7D8] flex items-center justify-between gap-2">
                      <div className="text-[11px] font-bold text-[#64748B] truncate">
                        <span className="text-[#1A2238]">{item.uploaderName}</span>
                        {item.isCuratedShowcase ? (
                          <span className="ml-1 text-[#0284C7]">· Reference</span>
                        ) : (
                          <span className="ml-1">
                            · {item.bookmarksCount} saved · {item.downloadsCount} opens
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveResource(item)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#1A2238] px-3 py-1.5 text-xs font-extrabold text-white shrink-0 hover:bg-[#334155] cursor-pointer"
                      >
                        {item.storagePath ? (
                          <>
                            <Download className="w-3.5 h-3.5" /> View
                          </>
                        ) : (
                          <>
                            <ExternalLink className="w-3.5 h-3.5" /> Open
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}

      {/* Upload Modal */}
      {showUploadModal && authUser && (
        <ResourceUploadModal
          userId={authUser.id}
          uploaderName={authUser.displayName}
          onClose={() => setShowUploadModal(false)}
          onSubmitted={handleSubmittedResource}
        />
      )}

      {/* Resource Detail Modal */}
      {activeResource && (
        <ResourceDetailModal
          resource={activeResource}
          viewerUserId={authUser?.id ?? null}
          isBookmarked={bookmarkIds.has(activeResource.id)}
          onClose={() => setActiveResource(null)}
          onToggleBookmark={(r) => void handleToggleBookmark(r)}
          onRequireAuth={() => {
            setActiveResource(null);
            onOpenAuthModal();
          }}
          onDeleted={(deletedId) => {
            setMyUploads((prev) => prev.filter((item) => item.id !== deletedId));
            setLiveResources((prev) => prev.filter((item) => item.id !== deletedId));
            setToastMessage('Your resource was deleted.');
          }}
        />
      )}
    </div>
  );
};
