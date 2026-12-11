import React from 'react';
import { Check, ArrowRight, Clock } from 'lucide-react';
import type { CuratedLesson } from '../../types/koto';
import { LinearProgress } from '../ui/ProgressIndicators';
import { Button } from '../ui/Button';

export interface LessonRowCardProps {
  lesson: CuratedLesson;
  onOpen: (lesson: CuratedLesson) => void;
}

const MODE_LABELS: Record<CuratedLesson['mode'], string> = {
  script: 'Script Atelier',
  reading: 'Reading Salon',
  cadence: 'Pitch & Cadence',
};

export function LessonRowCard({ lesson, onOpen }: LessonRowCardProps) {
  const statusDisplay =
    lesson.status === 'completed'
      ? { label: 'Completed', textClass: 'text-tokiwa', icon: <Check className="w-3.5 h-3.5" aria-hidden="true" /> }
      : lesson.status === 'in_progress'
        ? { label: 'In Progress', textClass: 'text-aizome', icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" /> }
        : { label: 'Upcoming', textClass: 'text-ash', icon: null };

  const actionLabel =
    lesson.status === 'completed'
      ? 'Review'
      : lesson.status === 'in_progress'
        ? 'Resume'
        : 'Preview';

  return (
    <article className="group py-5 border-b border-hairline last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ash">
          <span className="font-mono tabular-nums text-sumi font-medium">{lesson.number}.</span>
          <span>{lesson.volume}</span>
          <span aria-hidden="true">·</span>
          <span>{MODE_LABELS[lesson.mode]}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.level}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{lesson.durationMinutes} min</span>
          <span aria-hidden="true">·</span>
          <span className={`inline-flex items-center gap-1 font-medium ${statusDisplay.textClass}`}>
            {statusDisplay.icon}
            <span>{statusDisplay.label}</span>
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h3 className="font-serif text-lg font-medium text-sumi">
            {lesson.titleEn}
          </h3>
          <span className="font-serif text-sm text-graphite">{lesson.titleJp}</span>
        </div>

        <p className="text-sm text-graphite mt-1 leading-relaxed max-w-2xl">
          {lesson.summary}
        </p>

        <div className="mt-3 max-w-xs">
          <LinearProgress
            value={lesson.progress}
            tone={lesson.status === 'completed' ? 'tokiwa' : 'aizome'}
            metaText={`${lesson.progress}%`}
          />
        </div>
      </div>

      <div className="shrink-0 sm:self-center">
        <Button
          variant={lesson.status === 'in_progress' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => onOpen(lesson)}
          iconRight={<ArrowRight className="w-3.5 h-3.5" />}
          aria-label={`${actionLabel} lesson ${lesson.number}: ${lesson.titleEn}`}
        >
          {actionLabel}
        </Button>
      </div>
    </article>
  );
}
