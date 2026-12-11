import React, { useState } from 'react';
import type { FuriganaPolicy, RubySegment } from '../../types/koto';

export interface FuriganaTextProps {
  segments: RubySegment[];
  policy?: FuriganaPolicy;
  dark?: boolean;
  className?: string;
}

export function FuriganaText({
  segments,
  policy = 'always',
  dark = false,
  className = '',
}: FuriganaTextProps) {
  const [revealedIndices, setRevealedIndices] = useState<Record<number, boolean>>({});

  const toggleIndex = (idx: number) => {
    setRevealedIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <span className={`inline leading-[2.3] ${dark ? 'ruby-dark' : ''} ${className}`}>
      {segments.map((seg, idx) => {
        if (!seg.reading) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }

        if (policy === 'always') {
          return (
            <ruby key={idx} className="mx-[0.02em]">
              {seg.text}
              <rp>(</rp>
              <rt>{seg.reading}</rt>
              <rp>)</rp>
            </ruby>
          );
        }

        if (policy === 'hidden') {
          return <span key={idx}>{seg.text}</span>;
        }

        const isShown = Boolean(revealedIndices[idx]);
        return (
          <button
            key={idx}
            type="button"
            onClick={() => toggleIndex(idx)}
            aria-label={`${seg.text}: ${isShown ? `hide reading ${seg.reading}` : 'reveal reading'}`}
            aria-pressed={isShown}
            className={[
              'inline-block leading-[1.35] pb-[2px] mx-[1px] align-baseline cursor-pointer border-b border-dotted rounded-[1px] transition-colors',
              'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
              dark
                ? 'border-brass/75 hover:border-persimmon'
                : 'border-persimmon-deep/65 hover:border-persimmon-deep',
            ].join(' ')}
          >
            <ruby>
              {seg.text}
              <rp>(</rp>
              <rt
                className={
                  isShown
                    ? dark
                      ? 'opacity-100 !text-brass'
                      : 'opacity-100 !text-persimmon-deep'
                    : 'opacity-0'
                }
              >
                {seg.reading}
              </rt>
              <rp>)</rp>
            </ruby>
          </button>
        );
      })}
    </span>
  );
}
