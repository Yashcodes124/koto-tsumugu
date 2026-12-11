import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { CharacterId, CharacterMood } from '../../types/adventure';
import { GENERATED_ASSETS } from '../../data/assets';
import { CHARACTERS } from '../../data/characters';
import { SPRING_SNAPPY } from '../ui/AdventureMotion';

interface CompanionAvatarProps {
  characterId: CharacterId;
  mood?: CharacterMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32 sm:w-36 sm:h-36',
};

const MOOD_RING: Record<CharacterMood, string> = {
  happy: 'ring-[#2563EB]/25 bg-[#EFF6FF]',
  explaining: 'ring-[#0284C7]/30 bg-[#F0F9FF]',
  encouraging: 'ring-[#D97706]/35 bg-[#FFFBEB]',
  celebrating: 'ring-[#16A34A]/40 bg-[#ECFDF3]',
  listening: 'ring-[#DB2777]/35 bg-[#FDF2F8]',
};

const MOOD_ANIMATION: Record<
  CharacterMood,
  { y?: number[]; rotate?: number[]; scale?: number[] }
> = {
  happy: { y: [0, -3, 0] },
  explaining: { rotate: [0, -2, 2, 0] },
  encouraging: { rotate: [0, -4, 4, 0] },
  celebrating: { y: [0, -10, 0], scale: [1, 1.06, 1] },
  listening: { scale: [1, 1.03, 1] },
};

const CastSvgPortrait: React.FC<{ characterId: Exclude<CharacterId, 'mochi'> }> = ({
  characterId,
}) => {
  if (characterId === 'hana') {
    return (
      <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
        <rect width="80" height="80" fill="#E0F2FE" />
        {/* Warm bun hair & harbor bandana */}
        <circle cx="40" cy="36" r="21" fill="#3B2F2F" />
        <circle cx="57" cy="21" r="9" fill="#3B2F2F" />
        <path d="M22 25C29 19 51 19 58 25L56 31C48 27 32 27 24 31L22 25Z" fill="#0284C7" />
        {/* Face */}
        <circle cx="40" cy="40" r="16" fill="#FFE4CC" />
        {/* Expressive eyes & blush */}
        <circle cx="34" cy="39" r="2.3" fill="#1E293B" />
        <circle cx="46" cy="39" r="2.3" fill="#1E293B" />
        <circle cx="30" cy="43" r="2.6" fill="#FB7185" opacity="0.45" />
        <circle cx="50" cy="43" r="2.6" fill="#FB7185" opacity="0.45" />
        <path d="M36 45C38 47.5 42 47.5 44 45" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Apron shoulders */}
        <path d="M18 80C20 63 29 57 40 57C51 57 60 63 62 80H18Z" fill="#E5484D" />
        <path d="M30 59H50L52 80H28L30 59Z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (characterId === 'ren') {
    return (
      <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
        <rect width="80" height="80" fill="#FDF2F8" />
        {/* Indigo hair */}
        <path d="M19 40C19 23 28 16 40 16C52 16 61 23 61 40V46H19V40Z" fill="#1E293B" />
        {/* Face */}
        <circle cx="40" cy="41" r="15.5" fill="#FDE2C8" />
        {/* Round artisan glasses */}
        <circle cx="34" cy="40" r="4.5" stroke="#B45309" strokeWidth="1.6" fill="none" />
        <circle cx="46" cy="40" r="4.5" stroke="#B45309" strokeWidth="1.6" fill="none" />
        <path d="M38.5 40H41.5" stroke="#B45309" strokeWidth="1.6" />
        <circle cx="34" cy="40" r="1.8" fill="#1E293B" />
        <circle cx="46" cy="40" r="1.8" fill="#1E293B" />
        <path d="M36 47.5C38.5 49.5 41.5 49.5 44 47.5" stroke="#9A3412" strokeWidth="1.9" strokeLinecap="round" fill="none" />
        {/* Indigo haori jacket */}
        <path d="M16 80C19 63 29 58 40 58C51 58 61 63 64 80H16Z" fill="#1D4ED8" />
        <path d="M34 58L40 70L46 58" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
      <rect width="80" height="80" fill="#ECFDF3" />
      {/* Mountain traveler hair & straw-green headband */}
      <circle cx="40" cy="36" r="20" fill="#273244" />
      <rect x="21" y="25" width="38" height="6" rx="3" fill="#16A34A" />
      <circle cx="40" cy="41" r="15.5" fill="#FCE0C4" />
      <circle cx="34" cy="40" r="2.2" fill="#1E293B" />
      <circle cx="46" cy="40" r="2.2" fill="#1E293B" />
      <path d="M36 47C38.5 49 41.5 49 44 47" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M16 80C19 63 29 58 40 58C51 58 61 63 64 80H16Z" fill="#15803D" />
      <path d="M29 61L40 69L51 61" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  characterId,
  mood = 'happy',
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const profile = CHARACTERS[characterId];
  const isMochi = characterId === 'mochi';
  const imgSrc =
    mood === 'celebrating'
      ? GENERATED_ASSETS.companionCelebrate
      : GENERATED_ASSETS.companionMochi;

  return (
    <motion.div
      key={`${characterId}-${mood}`}
      animate={MOOD_ANIMATION[mood]}
      transition={
        mood === 'celebrating'
          ? { duration: 0.55, ease: 'easeOut' }
          : { duration: 0.45, ease: 'easeInOut' }
      }
      className={`relative shrink-0 overflow-hidden rounded-2xl ring-4 ${MOOD_RING[mood]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {isMochi && !imgError ? (
        <img
          src={imgSrc}
          alt={`${profile.name}, ${profile.role}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : isMochi ? (
        <div className="flex h-full w-full items-center justify-center bg-[#FFF1F2] font-display text-lg font-bold text-[#E5484D]">
          モチ
        </div>
      ) : (
        <CastSvgPortrait characterId={characterId} />
      )}
    </motion.div>
  );
};

export const CharacterSpeechCard: React.FC<{
  characterId: CharacterId;
  mood?: CharacterMood;
  message: string;
  japaneseLine?: string;
  compact?: boolean;
}> = ({ characterId, mood = 'happy', message, japaneseLine, compact = false }) => {
  const profile = CHARACTERS[characterId];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SNAPPY}
      className={`flex items-start gap-4 rounded-2xl border border-[#DCE4F0] bg-white ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <CompanionAvatar
        characterId={characterId}
        mood={mood}
        size={compact ? 'sm' : 'md'}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
          <span className="font-display font-bold text-[#172033]">
            {profile.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>{profile.japaneseName}</span>
          <span aria-hidden="true">·</span>
          <span>{profile.role}</span>
        </div>
        {japaneseLine ? (
          <p className="mt-1 font-medium text-[#1D4ED8] text-sm sm:text-base">
            {japaneseLine}
          </p>
        ) : null}
        <p className="mt-1 text-sm leading-relaxed text-[#334155]">
          {message}
        </p>
      </div>
    </motion.div>
  );
};
