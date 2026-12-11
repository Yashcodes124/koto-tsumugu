import React, { useState } from 'react';

export interface EditorialCardProps {
  children: React.ReactNode;
  variant?: 'paper' | 'mineral' | 'mulberry' | 'night-plum' | 'tinted';
  padding?: 'none' | 'md' | 'lg';
  className?: string;
}

const SURFACE_MAP: Record<NonNullable<EditorialCardProps['variant']>, string> = {
  paper: 'bg-paper text-ink border border-plum-line',
  mineral: 'bg-mineral text-ink border border-plum-line',
  tinted: 'bg-paper-tint/70 text-ink border border-plum-line',
  mulberry: 'bg-mulberry text-paper border border-brass/30',
  'night-plum': 'bg-night-plum text-paper border border-dark-line',
};

const PADDING_MAP = {
  none: '',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function EditorialCard({
  children,
  variant = 'paper',
  padding = 'md',
  className = '',
}: EditorialCardProps) {
  return (
    <div
      className={[
        'rounded-[6px]',
        SURFACE_MAP[variant],
        PADDING_MAP[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}

export interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
  fallbackGlyph?: string;
  fallbackTitle?: string;
  hoverZoom?: boolean;
}

export function EditorialImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
  fallbackGlyph = '言',
  fallbackTitle = 'KOTO Study Archive',
  hoverZoom = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative overflow-hidden rounded-[4px] bg-night-plum border border-plum-line ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={[
              'w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              hoverZoom ? 'group-hover:scale-[1.03]' : '',
            ].join(' ')}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-night-plum to-mulberry">
            <span className="font-serif text-4xl text-brass/80 mb-2" aria-hidden="true">
              {fallbackGlyph}
            </span>
            <span className="text-xs text-wisteria">{fallbackTitle}</span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-xs text-ink-muted font-serif italic">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
