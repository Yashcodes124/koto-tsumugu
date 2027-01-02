import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  Flag,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type {
  CommunityResource,
  ResourceReportReason,
} from '../../types/community';
import { COMMUNITY_CATEGORIES, RESOURCE_TYPE_META } from '../../data/communityResources';
import { formatBytes } from '../../utils/communityValidation';
import { communityRepository } from '../../services/communityRepository';
import { useNotify } from '../ui/NotificationProvider';

interface ResourceDetailModalProps {
  resource: CommunityResource;
  viewerUserId: string | null;
  isBookmarked: boolean;
  onClose: () => void;
  onToggleBookmark: (resource: CommunityResource) => void;
  onRequireAuth: () => void;
  onDeleted?: (resourceId: string) => void;
}

const REPORT_REASONS: { id: ResourceReportReason; label: string }[] = [
  { id: 'copyright', label: 'Copyright / Unauthorized Textbook' },
  { id: 'inaccurate_japanese', label: 'Inaccurate Japanese Content' },
  { id: 'broken_link', label: 'Broken Link or Corrupted File' },
  { id: 'inappropriate', label: 'Inappropriate or Off-Topic' },
  { id: 'spam', label: 'Spam / Promotional Content' },
  { id: 'other', label: 'Other Policy Concern' },
];

export const ResourceDetailModal: React.FC<ResourceDetailModalProps> = ({
  resource,
  viewerUserId,
  isBookmarked,
  onClose,
  onToggleBookmark,
  onRequireAuth,
  onDeleted,
}) => {
  const notify = useNotify();
  const [downloadHref, setDownloadHref] = useState<string | null>(
    resource.storagePath ? null : resource.externalUrl
  );
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Report state
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState<ResourceReportReason>('copyright');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Delete state
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const categoryMeta = COMMUNITY_CATEGORIES.find((c) => c.id === resource.category);
  const typeMeta = RESOURCE_TYPE_META[resource.resourceType];
  const isOwner =
    Boolean(viewerUserId) &&
    !resource.isCuratedShowcase &&
    resource.uploaderId === viewerUserId;

  const handlePrepareDownload = async () => {
    setActionError(null);
    setLoadingUrl(true);
    const res = await communityRepository.getSignedDownloadUrl(resource);
    setLoadingUrl(false);
    if (res.error || !res.url) {
      const msg = res.error ?? 'Could not prepare download link.';
      setActionError(msg);
      notify.error('Download unavailable', { message: msg });
      return;
    }
    setDownloadHref(res.url);
    notify.info('Download link ready', {
      message: 'Click the download button to open your file securely.',
      durationMs: 3200,
    });
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewerUserId) {
      onRequireAuth();
      return;
    }
    setActionError(null);
    setReportSubmitting(true);
    const res = await communityRepository.reportResource(
      viewerUserId,
      resource.id,
      reportReason,
      reportDetails
    );
    setReportSubmitting(false);
    if (res.error) {
      setActionError(res.error);
      notify.error('Could not submit report', { message: res.error });
      return;
    }
    setReportSuccess(true);
    setReportDetails('');
    notify.success('Report submitted', {
      message: 'Moderators will review this resource.',
    });
  };

  const handleDeleteOwn = async () => {
    if (!viewerUserId || !isOwner) return;
    setDeleting(true);
    setActionError(null);
    const res = await communityRepository.deleteOwnResource(viewerUserId, resource);
    setDeleting(false);
    if (res.error) {
      setActionError(res.error);
      notify.error('Could not delete resource', { message: res.error });
      return;
    }
    onDeleted?.(resource.id);
    onClose();
  };

  const statusPill =
    resource.status === 'approved'
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : resource.status === 'pending'
        ? 'bg-[#FEF3C7] text-[#B45309]'
        : 'bg-[#FEE2E2] text-[#B91C1C]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2238]/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl my-auto rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#F0F9FF] via-[#FFFDF8] to-[#FEF3C7] border-b border-[#E7DCCD] flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-lg bg-[#1A2238] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                {resource.level}
              </span>
              <span className="rounded-lg bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0369A1]">
                {typeMeta.shortLabel}
              </span>
              <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold capitalize ${statusPill}`}>
                {resource.status === 'pending' ? 'Pending Review' : resource.status}
              </span>
              {resource.editorFeatured && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                  <Sparkles className="w-3 h-3" /> Editor Approved
                </span>
              )}
              {resource.accessModel && (
                <span className="rounded-lg bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
                  {resource.accessModel}
                </span>
              )}
              {resource.isCuratedShowcase && (
                <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-bold text-[#475569]">
                  Curated External Reference
                </span>
              )}
            </div>
            <h2
              id="resource-detail-title"
              className="text-xl font-extrabold text-[#1A2238] leading-snug"
            >
              {resource.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close resource details"
            className="w-9 h-9 rounded-xl bg-white border border-[#E7DCCD] text-[#64748B] hover:text-[#1A2238] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {resource.rejectionReason && (
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-xs text-[#991B1B] flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Moderator Note:</p>
                <p className="mt-0.5">{resource.rejectionReason}</p>
              </div>
            </div>
          )}

          {resource.verificationStatus === 'maintenance_at_check' && (
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-xs text-[#92400E] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                <p className="font-extrabold">Notice from last check ({resource.lastVerifiedAt}):</p>
                <p className="mt-0.5">{resource.accessNote ?? 'This official site redirected to a maintenance page during our last check.'}</p>
              </div>
            </div>
          )}

          <p className="text-sm font-medium text-[#334155] leading-relaxed whitespace-pre-line">
            {resource.description}
          </p>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-4 text-xs">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[#0284C7] shrink-0" />
              <div>
                <p className="text-[#64748B] font-bold">
                  {resource.isCuratedShowcase ? 'Provider' : 'Shared By'}
                </p>
                <p className="font-extrabold text-[#1A2238]">{resource.uploaderName}</p>
              </div>
            </div>

            <div>
              <p className="text-[#64748B] font-bold">Category & Language</p>
              <p className="font-extrabold text-[#1A2238]">
                {categoryMeta?.label ?? resource.category} · {resource.language}
              </p>
            </div>

            {resource.accessModel && (
              <div>
                <p className="text-[#64748B] font-bold">Access & Account</p>
                <p className="font-extrabold text-[#1A2238]">
                  {resource.accessModel} ·{' '}
                  {resource.accountRequired ? 'Account required' : 'No account required'}
                </p>
              </div>
            )}

            {resource.lastVerifiedAt && (
              <div>
                <p className="text-[#64748B] font-bold">Last Checked</p>
                <p className="font-extrabold text-[#1A2238]">
                  {resource.lastVerifiedAt}{' '}
                  {resource.verificationStatus === 'maintenance_at_check'
                    ? '(maintenance page)'
                    : resource.verificationStatus === 'verified'
                      ? '(reachable)'
                      : '(unverified)'}
                </p>
              </div>
            )}

            {resource.fileName && (
              <div>
                <p className="text-[#64748B] font-bold">Attached File</p>
                <p className="font-extrabold text-[#1A2238] truncate">
                  {resource.fileName} ({formatBytes(resource.fileSizeBytes)})
                </p>
              </div>
            )}

            {resource.sourceAttribution && (
              <div>
                <p className="text-[#64748B] font-bold">Source Attribution</p>
                <p className="font-extrabold text-[#1A2238]">
                  {resource.sourceAttribution}
                </p>
              </div>
            )}

            {resource.accessNote && resource.verificationStatus !== 'maintenance_at_check' && (
              <div className="sm:col-span-2 pt-2 border-t border-[#E7DCCD]">
                <p className="text-[#64748B] font-bold">Access Conditions</p>
                <p className="font-semibold text-[#334155] mt-0.5">
                  {resource.accessNote}
                </p>
              </div>
            )}

            <div className="sm:col-span-2 pt-2 border-t border-[#E7DCCD]">
              <p className="text-[#64748B] font-bold">License & Rights Declaration</p>
              <p className="font-semibold text-[#334155] mt-0.5">
                {resource.licenseDeclaration}
              </p>
            </div>
          </div>

          {resource.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {resource.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] px-2.5 py-1 text-xs font-bold text-[#475569]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {actionError && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs font-bold text-[#B91C1C]">
              {actionError}
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#EFE7D8]">
            <div className="flex flex-wrap items-center gap-2">
              {resource.storagePath ? (
                downloadHref ? (
                  <a
                    href={downloadHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={resource.fileName ?? undefined}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#16A34A] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#15803D]"
                  >
                    <Download className="w-4 h-4" />
                    Download Ready (Open File)
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={loadingUrl}
                    onClick={handlePrepareDownload}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0284C7] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#0369A1] cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    {loadingUrl ? 'Generating Secure Link...' : 'Prepare File Download'}
                  </button>
                )
              ) : resource.externalUrl ? (
                <a
                  href={resource.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0284C7] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#0369A1]"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open External Resource
                </a>
              ) : null}

              {resource.isCuratedShowcase ? (
                <button
                  type="button"
                  onClick={() => onToggleBookmark(resource)}
                  className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                      : 'bg-white border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {isBookmarked ? 'Pinned (session only)' : 'Pin for session'}
                </button>
              ) : resource.status === 'approved' ? (
                <button
                  type="button"
                  onClick={() => onToggleBookmark(resource)}
                  className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
                      : 'bg-white border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {isBookmarked ? 'Saved' : 'Save'} ({resource.bookmarksCount})
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {!resource.isCuratedShowcase && resource.status === 'approved' && (
                <button
                  type="button"
                  onClick={() => {
                    if (!viewerUserId) {
                      onRequireAuth();
                      return;
                    }
                    setShowReportForm((s) => !s);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-2 text-xs font-extrabold text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report / Copyright
                </button>
              )}

              {isOwner && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-xs font-extrabold text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              )}
            </div>
          </div>

          {confirmDelete && (
            <div className="rounded-2xl bg-[#FEF2F2] border-2 border-[#FECACA] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold text-[#991B1B]">
                Permanently delete this submission and its uploaded file?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-xl bg-white border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#475569] cursor-pointer"
                >
                  Keep
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteOwn}
                  className="rounded-xl bg-[#DC2626] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}

          {/* Report / Copyright Complaint Panel */}
          {showReportForm && (
            <form
              onSubmit={handleSubmitReport}
              className="rounded-2xl bg-[#FFF7ED] border-2 border-[#FDBA74] p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#9A3412]">
                <AlertTriangle className="w-4 h-4" />
                Report Resource or Submit Copyright Complaint
              </div>

              {reportSuccess ? (
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  Report submitted to KOTO moderators for review. Thank you!
                </div>
              ) : (
                <>
                  <select
                    value={reportReason}
                    onChange={(e) =>
                      setReportReason(e.target.value as ResourceReportReason)
                    }
                    className="w-full rounded-xl bg-white border border-[#FDBA74] px-3 py-2 text-xs font-bold text-[#1A2238]"
                  >
                    {REPORT_REASONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>

                  <textarea
                    required
                    minLength={10}
                    maxLength={1500}
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide specific details (e.g., original copyright owner/title, inaccurate explanation, or broken URL)..."
                    className="w-full rounded-xl bg-white border border-[#FDBA74] px-3 py-2 text-xs font-semibold text-[#1A2238]"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReportForm(false)}
                      className="rounded-xl bg-white border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#475569] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={reportSubmitting}
                      className="rounded-xl bg-[#EA580C] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                    >
                      {reportSubmitting ? 'Sending...' : 'Submit Report'}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
