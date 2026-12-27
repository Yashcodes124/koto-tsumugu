import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import {
  getResourcesForDomain,
  type LearningDomainKey,
} from '../../data/learningResources';
import type { ResourceAccessModel } from '../../types/community';

interface SupplementaryResourcesBarProps {
  domain: LearningDomainKey;
  heading?: string;
  compact?: boolean;
}

const ACCESS_TONE: Record<ResourceAccessModel, string> = {
  Free: 'bg-[#ECFDF5] text-[#166534] border border-[#BBF7D0]',
  'Open-license': 'bg-[#EEF2FF] text-[#3730A3] border border-[#C7D2FE]',
  Freemium: 'bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]',
  Paid: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]',
};

/**
 * Subtle, optional external-resource strip aligned with KOTO's warm editorial palette.
 * Links open providers directly in a new tab with explicit access/account transparency.
 */
export const SupplementaryResourcesBar: React.FC<SupplementaryResourcesBarProps> = ({
  domain,
  heading = 'Optional supplementary resources',
  compact = false,
}) => {
  const resources = getResourcesForDomain(domain);
  if (resources.length === 0) return null;

  return (
    <aside
      aria-label={heading}
      className={`rounded-2xl border border-[#E7DCCD] bg-[#FAF4E8]/70 ${
        compact ? 'px-3.5 py-3' : 'px-4 py-3.5'
      } space-y-2.5`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
          {heading}
        </p>
        <p className="text-[11px] font-semibold text-[#64748B]">
          External sites · not required for KOTO progress
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {resources.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl border border-[#E7DCCD] bg-[#FFFDF8] hover:border-[#0284C7] px-3 py-2.5 flex flex-col justify-between gap-1.5 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-extrabold text-[#1A2238] group-hover:text-[#0284C7] leading-snug">
                  {item.title}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#0284C7] shrink-0 mt-0.5" />
              </div>
              <p className="text-[11px] font-medium text-[#64748B] line-clamp-2 leading-snug">
                {item.provider}
                {item.accountRequired ? ' · Account required' : ' · No account'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${ACCESS_TONE[item.accessModel]}`}
              >
                {item.accessModel}
              </span>
              {item.verificationStatus === 'maintenance_at_check' && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-[#FEF3C7] border border-[#FDE68A] px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                  <AlertTriangle className="w-2.5 h-2.5" /> Check site status
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </aside>
  );
};
