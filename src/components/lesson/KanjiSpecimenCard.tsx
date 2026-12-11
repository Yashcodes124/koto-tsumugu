import React, { useState } from 'react';
import { Grid2x2, Eye, EyeOff } from 'lucide-react';
import type { KanjiSpecimen } from '../../types/koto';
import { EditorialCard } from '../ui/EditorialCard';
import { FuriganaText } from './FuriganaText';

export interface KanjiSpecimenCardProps {
  specimen: KanjiSpecimen;
  onPractice?: () => void;
}

export function KanjiSpecimenCard({ specimen, onPractice }: KanjiSpecimenCardProps) {
  const [showGrid, setShowGrid] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);

  return (
    <EditorialCard variant="night-plum" padding="lg" className="relative overflow-hidden">
      {/* Subtle brass top rule accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brass/70 via-persimmon/60 to-transparent"
      />

      <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-dark-line">
        <div>
          <p className="text-xs text-brass">Kanji Specimen · {specimen.jlpt}</p>
          <h3 className="font-serif text-lg font-medium text-paper mt-0.5">
            {specimen.meaning}
          </h3>
        </div>
        <span className="font-mono text-xs tabular-nums text-wisteria shrink-0">
          {specimen.strokes} strokes
        </span>
      </div>

      {/* Illuminated Gallery Kanji Chamber */}
      <div className="my-6 flex flex-col items-center">
        <div
          className={[
            'w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center rounded-[4px] border border-brass/35 bg-night-plum-elevated select-none',
            showGrid ? 'kanji-grid-plum' : '',
          ].join(' ')}
        >
          <span className="font-serif text-[88px] sm:text-[96px] leading-none text-paper font-normal">
            {specimen.character}
          </span>
        </div>

        <div className="flex items-center gap-4 mt-3.5">
          <button
            type="button"
            onClick={() => setShowGrid((prev) => !prev)}
            aria-pressed={showGrid}
            className="inline-flex items-center gap-1.5 text-xs text-wisteria hover:text-paper py-1.5 px-2 rounded-[4px] hover:bg-mulberry/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-brass transition-colors whitespace-nowrap"
          >
            <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
          </button>
          <span className="text-dark-line" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={() => setShowFurigana((prev) => !prev)}
            aria-pressed={showFurigana}
            className="inline-flex items-center gap-1.5 text-xs text-wisteria hover:text-paper py-1.5 px-2 rounded-[4px] hover:bg-mulberry/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-brass transition-colors whitespace-nowrap"
          >
            {showFurigana ? (
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{showFurigana ? 'Hide Furigana' : 'Show Furigana'}</span>
          </button>
        </div>
      </div>

      {/* Readings Dictionary Layout */}
      <dl className="grid grid-cols-2 gap-4 py-4 border-t border-b border-dark-line text-sm">
        <div>
          <dt className="text-xs text-wisteria">On’yomi (音読み)</dt>
          <dd className="font-medium text-paper mt-1">{specimen.onyomi.join(' · ')}</dd>
        </div>
        <div>
          <dt className="text-xs text-wisteria">Kun’yomi (訓読み)</dt>
          <dd className="font-medium text-paper mt-1">{specimen.kunyomi.join(' · ')}</dd>
        </div>
      </dl>

      {/* Radical Breakdown & Editorial Footnote */}
      <div className="py-4 border-b border-dark-line space-y-2.5">
        <div className="text-xs text-wisteria">
          Radicals:{' '}
          <span className="text-paper font-medium">
            {specimen.radicals.map((r) => `${r.glyph} (${r.label})`).join(' + ')}
          </span>
        </div>
        <p className="text-xs text-paper/80 leading-relaxed">{specimen.editorialNote}</p>
      </div>

      {/* Context Example */}
      <div className="pt-4">
        <div className="text-base font-serif text-paper">
          <FuriganaText
            segments={specimen.exampleSentence}
            policy={showFurigana ? 'always' : 'hidden'}
            dark
          />
        </div>
        <p className="text-xs text-wisteria mt-1">{specimen.exampleTranslation}</p>
        {onPractice ? (
          <button
            type="button"
            onClick={onPractice}
            className="mt-4 text-xs font-medium text-persimmon hover:text-brass underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-persimmon whitespace-nowrap transition-colors"
          >
            Open in Script Studio →
          </button>
        ) : null}
      </div>
    </EditorialCard>
  );
}
