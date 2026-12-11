import React, { useState } from 'react';
import { ArrowRight, Check, Grid2x2 } from 'lucide-react';
import type {
  FuriganaPolicy,
  LearningModeId,
  SessionConfig,
  SessionFocus,
} from '../../types/koto';
import { LEARNING_MODES, SAMPLE_PITCH_WORDS } from '../../data/kotoData';
import { Button } from '../ui/Button';
import { EditorialCard, EditorialImage } from '../ui/EditorialCard';
import { FuriganaText } from '../lesson/FuriganaText';
import { PitchAccentLine } from '../lesson/PitchAccentLine';

export interface ModesViewProps {
  sessionConfig: SessionConfig;
  onUpdateConfig: (next: SessionConfig) => void;
  onLaunchMode: (config: SessionConfig) => void;
}

const DURATIONS: (5 | 12 | 20)[] = [5, 12, 20];
const FURIGANA_OPTIONS: { id: FuriganaPolicy; label: string; desc: string }[] = [
  { id: 'always', label: 'Full Furigana', desc: 'Phonetic guides above every kanji' },
  { id: 'tap', label: 'Tap to Reveal', desc: 'Show readings only when tapped' },
  { id: 'hidden', label: 'Kanji Only', desc: 'Unassisted native immersion' },
];
const FOCUS_OPTIONS: { id: SessionFocus; label: string }[] = [
  { id: 'balanced', label: 'Balanced Mix' },
  { id: 'new', label: 'New Material' },
  { id: 'review', label: 'Spaced Review' },
];

export function ModesView({
  sessionConfig,
  onUpdateConfig,
  onLaunchMode,
}: ModesViewProps) {
  const [previewGridOn, setPreviewGridOn] = useState(true);
  const [selectedPitchId, setSelectedPitchId] = useState(SAMPLE_PITCH_WORDS[0].id);

  const selectedMode =
    LEARNING_MODES.find((m) => m.id === sessionConfig.mode) ?? LEARNING_MODES[0];
  const selectedPitchWord =
    SAMPLE_PITCH_WORDS.find((w) => w.id === selectedPitchId) ?? SAMPLE_PITCH_WORDS[0];

  const selectModeId = (modeId: LearningModeId) => {
    onUpdateConfig({ ...sessionConfig, mode: modeId });
  };

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <header className="border-b border-hairline pb-7">
        <p className="text-xs text-ash">Study Architecture · Three Dedicated Interfaces</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-sumi">
              Learning Modes
            </h1>
            <p className="text-sm sm:text-base text-graphite mt-2 max-w-2xl leading-relaxed">
              Rather than blending every skill into one crowded feed, KOTO separates Japanese
              study into three quiet ateliers—each with its own spatial grammar and pacing.
            </p>
          </div>
          <p className="font-serif text-lg text-ash shrink-0">三つの学習様式</p>
        </div>
      </header>

      {/* Interface 1: Editorial Triptych Mode Selector */}
      <section aria-labelledby="mode-triptych-heading">
        <div className="flex items-baseline justify-between mb-5">
          <h2 id="mode-triptych-heading" className="font-serif text-xl font-medium text-sumi">
            01. Select a Study Atelier
          </h2>
          <span className="text-xs text-ash font-mono tabular-nums">
            Active: {selectedMode.index} · {selectedMode.nameEn}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEARNING_MODES.map((mode) => {
            const isSelected = mode.id === sessionConfig.mode;
            return (
              <div
                key={mode.id}
                className={[
                  'bg-paper rounded-[6px] border transition-colors flex flex-col overflow-hidden',
                  isSelected
                    ? 'border-aizome ring-1 ring-aizome/25'
                    : 'border-hairline hover:border-hairline-strong',
                ].join(' ')}
              >
                <div className="p-4 pb-0">
                  <EditorialImage
                    src={mode.imageUrl}
                    alt={mode.imageAlt}
                    aspectClass="aspect-[4/3]"
                    fallbackGlyph={mode.nameJp.slice(0, 1)}
                    fallbackTitle={mode.nameEn}
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono tabular-nums text-sumi font-medium">
                        {mode.index}. {mode.nameJp}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-aizome font-medium">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Selected</span>
                        </span>
                      ) : (
                        <span className="text-ash">Available</span>
                      )}
                    </div>

                    <h3 className="font-serif text-xl font-medium text-sumi mt-2.5">
                      {mode.nameEn}
                    </h3>
                    <p className="text-sm text-graphite leading-relaxed mt-2">
                      {mode.description}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-hairline space-y-1.5 text-xs text-graphite">
                      {mode.focusAreas.map((area) => (
                        <li key={area} className="flex items-baseline gap-2">
                          <span className="text-ash" aria-hidden="true">
                            —
                          </span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant={isSelected ? 'primary' : 'secondary'}
                      size="sm"
                      fullWidth
                      aria-pressed={isSelected}
                      onClick={() => selectModeId(mode.id)}
                    >
                      {isSelected ? 'Selected Atelier' : `Choose ${mode.nameEn.split(' ')[0]}`}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interface 2 & 3: Live Mode Specimen Preview + Session Cadence Configurator */}
      <section
        aria-label="Mode preview and session configuration"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        {/* Live Mode Specimen Canvas (7 cols) */}
        <EditorialCard variant="paper" padding="lg" className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-hairline">
              <div>
                <p className="text-xs text-ash">02. Live Interface Preview</p>
                <h2 className="font-serif text-xl font-medium text-sumi mt-0.5">
                  {selectedMode.nameEn} — {selectedMode.nameJp}
                </h2>
              </div>
              <span className="text-xs text-ash">{selectedMode.cadenceLabel}</span>
            </div>

            {/* Dynamic Interactive Preview tailored to the selected mode */}
            <div className="mt-6">
              {selectedMode.id === 'script' ? (
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={[
                        'w-32 h-32 rounded-[4px] border border-hairline-strong bg-washi flex items-center justify-center',
                        previewGridOn ? 'kanji-grid-bg' : '',
                      ].join(' ')}
                    >
                      <span className="font-serif text-[76px] leading-none text-sumi">
                        言
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewGridOn((v) => !v)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-graphite hover:text-sumi cursor-pointer py-1 px-2 rounded-[4px] hover:bg-mist"
                    >
                      <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{previewGridOn ? 'Hide Balance Grid' : 'Show Balance Grid'}</span>
                    </button>
                  </div>

                  <div className="space-y-3 text-sm">
                    <p className="text-xs text-ash">{selectedMode.samplePreview.kicker}</p>
                    <p className="font-serif text-2xl text-sumi">
                      <FuriganaText
                        segments={selectedMode.samplePreview.japanese}
                        policy={sessionConfig.furiganaPolicy}
                      />
                    </p>
                    <p className="text-sm text-graphite">
                      {selectedMode.samplePreview.gloss} ({selectedMode.samplePreview.romanization})
                    </p>
                    <p className="text-xs text-ash leading-relaxed pt-2 border-t border-hairline">
                      {selectedMode.methodologyNote}
                    </p>
                  </div>
                </div>
              ) : null}

              {selectedMode.id === 'reading' ? (
                <div className="space-y-4">
                  <p className="text-xs text-ash">
                    {selectedMode.samplePreview.kicker} · Furigana set to{' '}
                    <span className="text-sumi font-medium">{sessionConfig.furiganaPolicy}</span>
                    {sessionConfig.furiganaPolicy === 'tap'
                      ? ' (tap dotted kanji to reveal reading)'
                      : ''}
                  </p>
                  <div className="p-5 bg-washi rounded-[4px] border border-hairline">
                    <p className="font-serif text-2xl sm:text-[26px] text-sumi">
                      <FuriganaText
                        segments={selectedMode.samplePreview.japanese}
                        policy={sessionConfig.furiganaPolicy}
                      />
                    </p>
                  </div>
                  <p className="text-sm text-graphite">{selectedMode.samplePreview.gloss}</p>
                  <p className="text-xs text-ash leading-relaxed pt-2 border-t border-hairline">
                    {selectedMode.methodologyNote}
                  </p>
                </div>
              ) : null}

              {selectedMode.id === 'cadence' ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {SAMPLE_PITCH_WORDS.map((word) => {
                      const active = word.id === selectedPitchWord.id;
                      return (
                        <button
                          key={word.id}
                          type="button"
                          onClick={() => setSelectedPitchId(word.id)}
                          aria-pressed={active}
                          className={[
                            'px-3 py-1.5 text-xs rounded-[4px] border transition-colors cursor-pointer whitespace-nowrap',
                            active
                              ? 'bg-aizome text-white border-aizome'
                              : 'bg-washi text-sumi border-hairline hover:border-hairline-strong',
                          ].join(' ')}
                        >
                          {word.surface} · {word.reading}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-5 bg-washi rounded-[4px] border border-hairline">
                    <PitchAccentLine word={selectedPitchWord} />
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <p className="text-xs text-ash mt-6 pt-4 border-t border-hairline">
            Changes in the session desk update this preview and carry directly into the Lesson view.
          </p>
        </EditorialCard>

        {/* Interface 3: Session Cadence Configurator (5 cols) */}
        <EditorialCard variant="paper" padding="lg" className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="pb-4 border-b border-hairline">
              <p className="text-xs text-ash">03. Session Parameters</p>
              <h2 className="font-serif text-xl font-medium text-sumi mt-0.5">
                Configure Study Cadence
              </h2>
            </div>

            {/* Duration */}
            <fieldset>
              <legend className="text-xs font-medium text-graphite mb-2.5">
                Session Duration
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {DURATIONS.map((mins) => {
                  const active = sessionConfig.durationMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateConfig({ ...sessionConfig, durationMinutes: mins })
                      }
                      className={[
                        'min-h-10 px-3 py-2 text-xs font-mono tabular-nums rounded-[4px] border cursor-pointer transition-colors whitespace-nowrap',
                        'focus-visible:outline-2 focus-visible:outline-aizome',
                        active
                          ? 'bg-aizome text-white border-aizome'
                          : 'bg-washi text-sumi border-hairline hover:border-hairline-strong',
                      ].join(' ')}
                    >
                      {mins} min
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Furigana Policy */}
            <fieldset>
              <legend className="text-xs font-medium text-graphite mb-2.5">
                Furigana Support
              </legend>
              <div className="space-y-2">
                {FURIGANA_OPTIONS.map((opt) => {
                  const active = sessionConfig.furiganaPolicy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateConfig({ ...sessionConfig, furiganaPolicy: opt.id })
                      }
                      className={[
                        'w-full text-left px-3.5 py-2.5 rounded-[4px] border cursor-pointer transition-colors flex items-center justify-between gap-3',
                        'focus-visible:outline-2 focus-visible:outline-aizome',
                        active
                          ? 'bg-aizome-soft border-aizome text-sumi'
                          : 'bg-washi border-hairline text-sumi hover:border-hairline-strong',
                      ].join(' ')}
                    >
                      <div>
                        <div className="text-xs font-medium">{opt.label}</div>
                        <div className="text-[11px] text-ash">{opt.desc}</div>
                      </div>
                      {active ? (
                        <Check className="w-4 h-4 text-aizome shrink-0" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Focus Balance */}
            <fieldset>
              <legend className="text-xs font-medium text-graphite mb-2.5">
                Material Balance
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {FOCUS_OPTIONS.map((opt) => {
                  const active = sessionConfig.focus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateConfig({ ...sessionConfig, focus: opt.id })}
                      className={[
                        'min-h-10 px-2.5 py-2 text-xs font-medium rounded-[4px] border cursor-pointer transition-colors whitespace-nowrap',
                        'focus-visible:outline-2 focus-visible:outline-aizome',
                        active
                          ? 'bg-sumi text-white border-sumi'
                          : 'bg-washi text-sumi border-hairline hover:border-hairline-strong',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-8 pt-5 border-t border-hairline">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              iconRight={<ArrowRight className="w-4 h-4" />}
              onClick={() => onLaunchMode(sessionConfig)}
            >
              Start {selectedMode.nameEn.split(' ')[0]} Session
            </Button>
          </div>
        </EditorialCard>
      </section>
    </div>
  );
}
