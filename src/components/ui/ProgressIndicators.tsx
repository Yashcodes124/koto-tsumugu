import React from 'react';
import type { CuratedLesson } from '../../types/koto';

export interface LinearProgressProps {
  value: number;
  label?: string;
  metaText?: string;
  tone?: 'aizome' | 'tokiwa' | 'sumi';
  className?: string;
}

const BAR_TONE_CLASSES = {
  aizome: 'bg-aizome',
  tokiwa: 'bg-tokiwa',
  sumi: 'bg-sumi',
};

export function LinearProgress({
  value,
  label,
  metaText,
  tone = 'aizome',
  className = '',
}: LinearProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={`w-full ${className}`}>
      {(label || metaText) && (
        <div className="flex items-baseline justify-between gap-3 mb-2 text-xs">
          {label ? <span className="text-graphite font-medium">{label}</span> : <span />}
          <span className="font-mono tabular-nums text-ash shrink-0">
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
        className="w-full h-[3px] bg-hairline overflow-hidden rounded-full"
      >
        <div
          className={`h-full rounded-full transition-[transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left ${BAR_TONE_CLASSES[tone]}`}
          style={{ transform: `scaleX(${clamped / 100})` }}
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
}

export function MasteryRing({
  value,
  size = 76,
  label,
  sublabel,
}: MasteryRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const strokeWidth = 3;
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
            stroke="#DFE2DD"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1E3A5F"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-sm font-medium tabular-nums text-sumi">
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-sumi">{label}</div>
        {sublabel ? <div className="text-xs text-ash mt-0.5">{sublabel}</div> : null}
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
      <div className="flex items-end gap-2.5 h-24 pb-2 border-b border-sumi/20">
        {lessons.map((lesson) => {
          const fillColor =
            lesson.status === 'completed'
              ? 'bg-tokiwa'
              : lesson.status === 'in_progress'
                ? 'bg-aizome'
                : 'bg-hairline';
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onSelectLesson?.(lesson)}
              title={`${lesson.number}. ${lesson.titleEn} (${lesson.progress}%)`}
              aria-label={`Lesson ${lesson.number}: ${lesson.titleEn}, ${lesson.progress}% complete`}
              className="group relative flex-1 h-full min-w-[40px] flex flex-col justify-end rounded-[2px] border border-hairline bg-washi overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aizome hover:border-aizome transition-colors"
            >
              <div
                className={`w-full origin-bottom transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${fillColor}`}
                style={{ height: `${Math.max(lesson.progress, 6)}%`, opacity: lesson.progress === 0 ? 0.35 : 0.88 }}
              />
              <span className="absolute top-1.5 inset-x-0 text-center font-mono text-[11px] tabular-nums text-sumi/80 group-hover:text-sumi">
                {lesson.number}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-2 text-xs text-ash">
        <span>Vol. 01 · Spine Archive</span>
        <span className="font-mono tabular-nums">
          {lessons.filter((l) => l.status === 'completed').length} / {lessons.length} complete
        </span>
      </div>
    </div>
  );
}
