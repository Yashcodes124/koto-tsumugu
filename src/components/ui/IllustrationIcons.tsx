import React from 'react';
import type { LessonIconId } from '../../types/adventure';

interface IconProps {
  icon: LessonIconId;
  className?: string;
}

/**
 * Crisp custom Japanese adventure emblems for lessons, regions, and achievements.
 */
export const AdventureEmblem: React.FC<IconProps> = ({ icon, className = 'w-6 h-6' }) => {
  switch (icon) {
    case 'lighthouse':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M12 26L14 11H18L20 26H12Z" fill="#FFF7ED" stroke="#C23035" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 17H19M12.5 22H19.5" stroke="#E5484D" strokeWidth="2.5" />
          <path d="M12 11L16 6L20 11H12Z" fill="#E5484D" />
          <circle cx="16" cy="9" r="1.5" fill="#FDE047" />
          <path d="M6 27C9 25.5 12 25.5 16 27C20 28.5 23 28.5 26 27" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 19C8 14 13 12 17 15C19 16.5 18.5 19.5 16 19.5C14 19.5 13.5 17.5 15 16.5" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M4 24C9 21 14 21 18 24C22 27 25 26 28 23" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="22" cy="11" r="3" fill="#F59E0B" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4V8" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
          <rect x="12" y="7" width="8" height="3" rx="1" fill="#1E293B" />
          <rect x="9" y="10" width="14" height="14" rx="6" fill="#E5484D" />
          <path d="M9.5 14.5H22.5M9.5 19.5H22.5" stroke="#991B1B" strokeWidth="1.5" />
          <rect x="12" y="24" width="8" height="2.5" rx="1" fill="#1E293B" />
          <path d="M16 26.5V29" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'matcha':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M7 14H25C25 21 21.5 25 16 25C10.5 25 7 21 7 14Z" fill="#ECFDF3" stroke="#15803D" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="16" cy="14" rx="8.5" ry="2.5" fill="#16A34A" />
          <path d="M12 26H20" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 8C13 6.5 14 6 14 5M18 8.5C18 7 19 6.5 19 5.5" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'blossom':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="9.5" r="4.2" fill="#F472B6" />
          <circle cx="22.2" cy="14" r="4.2" fill="#F472B6" />
          <circle cx="19.8" cy="21.2" r="4.2" fill="#F472B6" />
          <circle cx="12.2" cy="21.2" r="4.2" fill="#F472B6" />
          <circle cx="9.8" cy="14" r="4.2" fill="#F472B6" />
          <circle cx="16" cy="16" r="3" fill="#FDE047" />
        </svg>
      );
    case 'scroll':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="6" width="16" height="20" rx="2.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <path d="M6 8H26M6 24H26" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 12H20M12 16H20M12 20H17" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'torii':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 9C10 11 22 11 27 9" stroke="#C23035" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M7 14H25" stroke="#E5484D" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M11 11V27M21 11V27" stroke="#E5484D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M16 11V14" stroke="#C23035" strokeWidth="2.4" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="18" height="16" rx="4" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.2" />
          <rect x="10" y="10" width="12" height="6" rx="1.5" fill="#93C5FD" />
          <circle cx="11.5" cy="19.5" r="1.4" fill="#E5484D" />
          <circle cx="20.5" cy="19.5" r="1.4" fill="#E5484D" />
          <path d="M10 26L12 23M22 26L20 23" stroke="#1E3A8A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'pagoda':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4V8" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 12L16 8L23 12H9Z" fill="#E5484D" />
          <path d="M7 18L16 14L25 18H7Z" fill="#C23035" />
          <path d="M5 24L16 20L27 24H5Z" fill="#E5484D" />
          <rect x="12" y="24" width="8" height="4" fill="#7C2D12" />
        </svg>
      );
    case 'mountain':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M4 26L13.5 9.5C14.6 7.6 17.4 7.6 18.5 9.5L28 26H4Z" fill="#2563EB" />
          <path d="M11.6 13L13.5 9.5C14.6 7.6 17.4 7.6 18.5 9.5L20.4 13L18 14.5L16 12.5L14 14.5L11.6 13Z" fill="#FFFFFF" />
        </svg>
      );
  }
};
