import React, { useState } from 'react';

export interface EditorialCardProps {
  children: React.ReactNode;
  variant?: 'paper' | 'washi' | 'subtle';
  padding?: 'none' | 'md' | 'lg';
  className?: string;
}

const SURFACE_MAP = {
  paper: 'bg-paper border border-hairline',
  washi: 'bg-washi border border-hairline',
  subtle: 'bg-mist/55 border border-hairline',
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
}

export function EditorialImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
  fallbackGlyph = '言',
  fallbackTitle = 'KOTO Study Archive',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative overflow-hidden rounded-[4px] bg-mist border border-hairline ${aspectClass}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-washi to-mist">
            <span className="font-serif text-4xl text-aizome/70 mb-2" aria-hidden="true">
              {fallbackGlyph}
            </span>
            <span className="text-xs text-ash">{fallbackTitle}</span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-xs text-ash font-serif italic">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
