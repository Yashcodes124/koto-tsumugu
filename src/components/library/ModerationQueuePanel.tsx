import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Flag,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  CommunityResource,
  ResourceReportRecord,
} from '../../types/community';
import { RESOURCE_TYPE_META } from '../../data/communityResources';
import { communityRepository } from '../../services/communityRepository';
import { useNotify } from '../ui/NotificationProvider';

interface ModerationQueuePanelProps {
  queue: CommunityResource[];
  reports: ResourceReportRecord[];
  onPreview: (resource: CommunityResource) => void;
  onRefresh: () => void;
}

export const ModerationQueuePanel: React.FC<ModerationQueuePanelProps> = ({
  queue,
  reports,
  onPreview,
  onRefresh,
}) => {
  const notify = useNotify();
  const [reasonDrafts, setReasonDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleModerate = async (
    resource: CommunityResource,
    status: 'approved' | 'rejected' | 'removed',
    featured = false
  ) => {
    setFeedback(null);
    const reason = (reasonDrafts[resource.id] ?? '').trim();
    if ((status === 'rejected' || status === 'removed') && reason.length < 5) {
      const msg =
        'Please enter a clear moderation reason (at least 5 characters) before rejecting or removing.';
      setFeedback(msg);
      notify.warning('Reason required', { message: msg });
      return;
    }

    setBusyId(resource.id);
    const res = await communityRepository.moderateResource(
      resource.id,
      status,
      reason || undefined,
      featured
    );
    setBusyId(null);

    if (res.error) {
      setFeedback(res.error);
      notify.error('Moderation failed', { message: res.error });
      return;
    }

    const msg = `Updated "${resource.title}" → ${status}${featured ? ' (featured)' : ''}.`;
    setFeedback(msg);
    notify.success(`Submission ${status}`, { message: resource.title });
    onRefresh();
  };

  const handleResolveReport = async (
    report: ResourceReportRecord,
    status: 'dismissed' | 'actioned'
  ) => {
    setFeedback(null);
    setBusyId(report.id);
    const res = await communityRepository.resolveReport(
      report.id,
      status,
      status === 'actioned'
        ? 'Reviewed by moderator and actioned.'
        : 'Reviewed by moderator — no policy violation found.'
    );
    setBusyId(null);
    if (res.error) {
      setFeedback(res.error);
      notify.error('Could not resolve report', { message: res.error });
      return;
    }
    setFeedback(`Report marked as ${status}.`);
    notify.success('Report resolved', { message: `Marked as ${status}.` });
    onRefresh();
  };

  const pendingItems = queue.filter((q) => q.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#EEF2FF] border-2 border-[#C7D2FE] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#4338CA] shrink-0 mt-0.5" />
        <div className="text-xs text-[#312E81] leading-relaxed">
          <p className="font-extrabold text-sm">
            KOTO Moderator Desk ({pendingItems.length} pending · {reports.length} open reports)
          </p>
          <p className="mt-0.5">
            Inspect every submission’s Japanese accuracy, file safety, and copyright compliance
            before approving it for public visibility.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#BAE6FD] px-4 py-2.5 text-xs font-extrabold text-[#0369A1]">
          {feedback}
        </div>
      )}

      {/* Pending Submissions */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-[#1A2238]">
          Submissions Awaiting Review ({pendingItems.length})
        </h3>
        {pendingItems.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFDF8] border border-[#E7DCCD] p-5 text-center text-xs font-bold text-[#64748B]">
            All caught up! No pending community submissions right now.
          </div>
        ) : (
          pendingItems.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                      Pending
                    </span>
                    <span className="rounded-lg bg-[#1A2238] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {item.level}
                    </span>
                    <span className="rounded-lg bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-extrabold text-[#0369A1]">
                      {RESOURCE_TYPE_META[item.resourceType].shortLabel}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-[#1A2238]">
                    {item.title}
                  </h4>
                  <p className="text-xs font-semibold text-[#64748B]">
                    By {item.uploaderName} · License: {item.licenseDeclaration}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onPreview(item)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#1A2238] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Inspect
                </button>
              </div>

              <p className="text-xs font-medium text-[#475569] line-clamp-2">
                {item.description}
              </p>

              <input
                type="text"
                value={reasonDrafts[item.id] ?? ''}
                onChange={(e) =>
                  setReasonDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                placeholder="Moderation note (required if rejecting or removing)..."
                className="w-full rounded-xl bg-white border border-[#E7DCCD] px-3 py-2 text-xs font-semibold text-[#1A2238]"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleModerate(item, 'approved', false)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleModerate(item, 'approved', true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0284C7] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Approve & Feature
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleModerate(item, 'rejected')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#EA580C] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleModerate(item, 'removed')}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#DC2626] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Open Reports / Copyright Complaints */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-[#1A2238] flex items-center gap-1.5">
          <Flag className="w-4 h-4 text-[#EA580C]" />
          Open User Reports & Copyright Complaints ({reports.length})
        </h3>
        {reports.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFDF8] border border-[#E7DCCD] p-5 text-center text-xs font-bold text-[#64748B]">
            No open reports at this time.
          </div>
        ) : (
          reports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-lg bg-[#EA580C] px-2 py-0.5 font-extrabold text-white uppercase">
                  {rep.reason.replace('_', ' ')}
                </span>
                <span className="font-bold text-[#9A3412]">
                  Resource ID: {rep.resourceId.slice(0, 8)}...
                </span>
              </div>
              <p className="text-xs font-semibold text-[#1A2238]">{rep.details}</p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={busyId === rep.id}
                  onClick={() => handleResolveReport(rep, 'actioned')}
                  className="rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  Mark Actioned
                </button>
                <button
                  type="button"
                  disabled={busyId === rep.id}
                  onClick={() => handleResolveReport(rep, 'dismissed')}
                  className="rounded-xl bg-white border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#475569] cursor-pointer"
                >
                  Dismiss Report
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
