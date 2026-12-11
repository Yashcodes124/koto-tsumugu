import React from 'react';
import { motion } from 'motion/react';
import type { CuratedLesson } from '../../types/koto';
import { KOTO_EASE } from './MotionPrimitives';

export interface LinearProgressProps {
  value: number;
  label?: string;
  metaText?: string;
  tone?: 'persimmon' | 'moss' | 'mulberry' | 'brass';
  dark?: boolean;
  className?: string;
}

const BAR_TONE_CLASSES = {
  persimmon: 'bg-persimmon',
  moss: 'bg-moss',
  mulberry: 'bg-mulberry',
  brass: 'bg-brass',
};

export function LinearProgress({
  value,
  label,
  metaText,
  tone = 'persimmon',
  dark = false,
  className = '',
}: LinearProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={`w-full ${className}`}>
      {(label || metaText) && (
        <div className="flex items-baseline justify-between gap-3 mb-2 text-xs">
          {label ? (
            <span className={dark ? 'text-paper/90 font-medium' : 'text-ink-secondary font-medium'}>
              {label}
            </span>
          ) : (
            <span />
          )}
          <span
            className={`font-mono tabular-nums shrink-0 ${
              dark ? 'text-wisteria' : 'text-ink-muted'
            }`}
          >
            {metaText ?? `${clamped}%`}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Study progress'}
        className={`w-full h-[3px] overflow-hidden rounded-full ${
          dark ? 'bg-paper/15' : 'bg-plum-line'
        }`}
      >
        <motion.div
          initial={false}
          animate={{ scaleX: clamped / 100 }}
          transition={{ duration: 0.55, ease: KOTO_EASE }}
          className={`h-full rounded-full origin-left ${BAR_TONE_CLASSES[tone]}`}
        />
      </div>
    </div>
  );
}

export interface MasteryRingProps {
  value: number;
  size?: number;
  label: string;
  sublabel?: string;
  tone?: 'mulberry' | 'persimmon' | 'moss';
}

const RING_STROKE = {
  mulberry: '#4D3656',
  persimmon: '#D9684B',
  moss: '#71836C',
};

export function MasteryRing({
  value,
  size = 76,
  label,
  sublabel,
  tone = 'mulberry',
}: MasteryRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const strokeWidth = 3.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#DDD4CA"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={RING_STROKE[tone]}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.55, ease: KOTO_EASE }}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-sm font-medium tabular-nums text-ink">
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-ink">{label}</div>
        {sublabel ? <div className="text-xs text-ink-muted mt-0.5">{sublabel}</div> : null}
      </div>
    </div>
  );
}

export interface VolumeSpineProgressProps {
  lessons: CuratedLesson[];
  onSelectLesson?: (lesson: CuratedLesson) => void;
}

/**
 * Editorial Japanese "Archive Bookshelf" progress tracker.
 * Represents each lesson as a vertical bound volume spine that fills proportionally.
 */
export function VolumeSpineProgress({
  lessons,
  onSelectLesson,
}: VolumeSpineProgressProps) {
  return (
    <div className="w-full">
      <div className="flex items-end gap-2.5 h-24 pb-2 border-b border-brass/50">
        {lessons.map((lesson) => {
          const fillColor =
            lesson.status === 'completed'
              ? 'bg-moss'
              : lesson.status === 'in_progress'
                ? 'bg-persimmon'
                : 'bg-plum-line';
          return (
            <motion.button
              key={lesson.id}
              type="button"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18, ease: KOTO_EASE }}
              onClick={() => onSelectLesson?.(lesson)}
              title={`${lesson.number}. ${lesson.titleEn} (${lesson.progress}%)`}
              aria-label={`Lesson ${lesson.number}: ${lesson.titleEn}, ${lesson.progress}% complete`}
              className="group relative flex-1 h-full min-w-[40px] flex flex-col justify-end rounded-[3px] border border-plum-line bg-mineral overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon-deep hover:border-mulberry transition-colors"
            >
              <motion.div
                initial={false}
                animate={{ height: `${Math.max(lesson.progress, 8)}%` }}
                transition={{ duration: 0.5, ease: KOTO_EASE }}
                className={`w-full origin-bottom ${fillColor}`}
                style={{ opacity: lesson.progress === 0 ? 0.45 : 0.9 }}
              />
              <span className="absolute top-1.5 inset-x-0 text-center font-mono text-[11px] tabular-nums text-ink/85 group-hover:text-ink">
                {lesson.number}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-2.5 text-xs text-ink-muted">
        <span>Vol. 01 · Spine Archive</span>
        <span className="font-mono tabular-nums text-ink-secondary">
          {lessons.filter((l) => l.status === 'completed').length} / {lessons.length} complete
        </span>
      </div>
    </div>
  );
}
