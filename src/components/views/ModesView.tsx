import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Grid2x2 } from 'lucide-react';
import type {
  FuriganaPolicy,
  LearningExperienceId,
  LearningModeId,
  SessionConfig,
  SessionFocus,
} from '../../types/koto';
import {
  KOTO_IMAGES,
  LEARNING_EXPERIENCES,
  LEARNING_MODES,
  SAMPLE_PITCH_WORDS,
} from '../../data/kotoData';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { KOTO_EASE, WashiAtmosphereLayer } from '../ui/MotionPrimitives';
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

  const selectedExperience =
    LEARNING_EXPERIENCES.find((e) => e.id === sessionConfig.experience) ??
    LEARNING_EXPERIENCES[0];
  const selectedMode =
    LEARNING_MODES.find((m) => m.id === sessionConfig.mode) ?? LEARNING_MODES[0];
  const selectedPitchWord =
    SAMPLE_PITCH_WORDS.find((w) => w.id === selectedPitchId) ?? SAMPLE_PITCH_WORDS[0];

  const selectExperienceId = (experience: LearningExperienceId) => {
    onUpdateConfig({ ...sessionConfig, experience });
  };

  const selectModeId = (modeId: LearningModeId) => {
    onUpdateConfig({ ...sessionConfig, mode: modeId });
  };

  return (
    <div className="space-y-12">
      {/* Atmospheric Night Plum Banner */}
      <header className="relative overflow-hidden rounded-[8px] bg-night-plum text-paper border border-dark-line px-6 py-9 sm:px-10 sm:py-11">
        <img
          src={KOTO_IMAGES.modeCadence}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-lighten"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#281F30]/96 via-[#281F30]/82 to-[#4D3656]/55"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-xs text-brass">
              Study Architecture · Three Experiences × Three Skill Studios
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-paper mt-2">
              Learning Modes & Studios
            </h1>
            <p className="text-sm sm:text-base text-paper/82 mt-2.5 max-w-2xl leading-relaxed">
              Combine your preferred learning posture—Explore, Focus, or Academy—with a dedicated
              skill studio tailored for kanji craft, literary reading, or spoken rhythm.
            </p>
          </div>
          <p className="font-serif text-lg text-wisteria shrink-0">三つの学び・三つの工房</p>
        </div>
      </header>

      {/* Section 01: Three Learning Experiences (Explore / Focus / Academy) */}
      <section aria-labelledby="modes-experiences-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 id="modes-experiences-heading" className="font-serif text-xl font-medium text-night-plum">
            01. Choose Your Learning Experience
          </h2>
          <span className="text-xs text-ink-muted font-mono">
            Active Experience: {selectedExperience.nameEn}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEARNING_EXPERIENCES.map((exp) => {
            const isSelected = exp.id === sessionConfig.experience;
            const isAcademy = exp.tone === 'mulberry';

            return (
              <div
                key={exp.id}
                className={[
                  'rounded-[6px] border p-6 flex flex-col justify-between transition-colors',
                  isAcademy
                    ? isSelected
                      ? 'bg-mulberry text-paper border-brass ring-1 ring-brass/40'
                      : 'bg-mulberry/90 text-paper border-dark-line'
                    : isSelected
                      ? exp.tone === 'moss'
                        ? 'bg-paper text-ink border-moss ring-1 ring-moss/35'
                        : 'bg-paper text-ink border-persimmon ring-1 ring-persimmon/35'
                      : 'bg-paper text-ink border-plum-line',
                ].join(' ')}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-mono ${
                        isAcademy
                          ? 'text-brass'
                          : exp.tone === 'moss'
                            ? 'text-moss-ink'
                            : 'text-persimmon-deep'
                      }`}
                    >
                      {exp.index}. {exp.nameJp}
                    </span>
                    {isSelected ? (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isAcademy
                            ? 'text-brass'
                            : exp.tone === 'moss'
                              ? 'text-moss-ink'
                              : 'text-persimmon-deep'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Selected</span>
                      </span>
                    ) : (
                      <span className={isAcademy ? 'text-wisteria' : 'text-ink-muted'}>
                        Available
                      </span>
                    )}
                  </div>

                  <h3
                    className={`font-serif text-2xl font-medium mt-2.5 ${
                      isAcademy ? 'text-paper' : 'text-night-plum'
                    }`}
                  >
                    {exp.nameEn}
                  </h3>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      isAcademy ? 'text-paper/82' : 'text-ink-secondary'
                    }`}
                  >
                    {exp.description}
                  </p>

                  <ul
                    className={`mt-4 pt-3.5 border-t space-y-1.5 text-xs ${
                      isAcademy
                        ? 'border-brass/25 text-wisteria'
                        : 'border-plum-line text-ink-secondary'
                    }`}
                  >
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-baseline gap-2">
                        <span aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5">
                  <Button
                    variant={
                      isSelected
                        ? isAcademy
                          ? 'seal'
                          : 'primary'
                        : isAcademy
                          ? 'darkSecondary'
                          : 'secondary'
                    }
                    size="sm"
                    fullWidth
                    aria-pressed={isSelected}
                    onClick={() => selectExperienceId(exp.id)}
                  >
                    {isSelected ? `${exp.nameEn} Active` : `Select ${exp.nameEn}`}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 02: Asymmetrical Skill Studio Showcase (7 cols Feature Plate + 5 cols Studio Selector) */}
      <section aria-labelledby="mode-studios-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 id="mode-studios-heading" className="font-serif text-xl font-medium text-night-plum">
            02. Select a Skill Studio
          </h2>
          <span className="text-xs text-ink-muted font-mono tabular-nums">
            Active Studio: {selectedMode.index} · {selectedMode.nameEn}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Cinematic Studio Plate (7 cols) */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-[8px] bg-night-plum border border-dark-line min-h-[380px] flex flex-col justify-end">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedMode.id}
                initial={{ opacity: 0.25, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.4, ease: KOTO_EASE }}
                className="absolute inset-0"
              >
                <img
                  src={selectedMode.imageUrl}
                  alt={selectedMode.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#281F30]/96 via-[#281F30]/60 to-[#281F30]/15"
                />
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${selectedMode.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: KOTO_EASE }}
                className="relative z-10 p-6 sm:p-8"
              >
                <div className="flex items-center gap-3 text-xs text-brass font-mono">
                  <span>{selectedMode.index}.</span>
                  <span className="font-serif text-wisteria">{selectedMode.nameJp}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-wisteria">{selectedMode.cadenceLabel}</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-paper mt-2">
                  {selectedMode.nameEn}
                </h3>

                <p className="text-sm text-paper/85 leading-relaxed mt-2.5 max-w-xl">
                  {selectedMode.description}
                </p>

                <div className="mt-5 pt-4 border-t border-brass/25 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-wisteria">
                  {selectedMode.focusAreas.map((area) => (
                    <span key={area}>— {area}</span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Studio Selector Rail (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {LEARNING_MODES.map((mode) => {
              const isSelected = mode.id === sessionConfig.mode;
              return (
                <motion.button
                  key={mode.id}
                  type="button"
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.16, ease: KOTO_EASE }}
                  aria-pressed={isSelected}
                  onClick={() => selectModeId(mode.id)}
                  className={[
                    'w-full flex-1 text-left rounded-[6px] border p-4 flex items-center gap-4 cursor-pointer transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                    isSelected
                      ? 'bg-paper border-persimmon-deep ring-1 ring-persimmon/30'
                      : 'bg-paper/85 border-plum-line hover:border-mulberry',
                  ].join(' ')}
                >
                  <div className="w-20 h-20 rounded-[4px] overflow-hidden shrink-0 border border-plum-line bg-night-plum">
                    <img
                      src={mode.imageUrl}
                      alt={mode.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-mulberry font-medium">
                        {mode.index}. {mode.nameJp}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-persimmon-deep font-medium">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Selected</span>
                        </span>
                      ) : null}
                    </div>
                    <div className="font-serif text-lg font-medium text-night-plum mt-1">
                      {mode.nameEn}
                    </div>
                    <p className="text-xs text-ink-secondary mt-0.5 line-clamp-2">
                      {mode.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 03: Live Studio Specimen Preview + Session Configurator */}
      <section
        aria-label="Mode preview and session configuration"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        {/* Live Specimen Canvas (7 cols) */}
        <EditorialCard
          variant={selectedMode.id === 'cadence' ? 'night-plum' : 'paper'}
          padding="lg"
          className="lg:col-span-7 relative overflow-hidden flex flex-col justify-between"
        >
          {selectedMode.id !== 'cadence' ? (
            <WashiAtmosphereLayer opacityClass="opacity-[0.22]" />
          ) : null}

          <div className="relative z-10">
            <div
              className={`flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b ${
                selectedMode.id === 'cadence' ? 'border-dark-line' : 'border-plum-line'
              }`}
            >
              <div>
                <p
                  className={`text-xs ${
                    selectedMode.id === 'cadence' ? 'text-brass' : 'text-mulberry font-medium'
                  }`}
                >
                  03. Live Interface Preview · {selectedExperience.nameEn}
                </p>
                <h2
                  className={`font-serif text-xl font-medium mt-0.5 ${
                    selectedMode.id === 'cadence' ? 'text-paper' : 'text-night-plum'
                  }`}
                >
                  {selectedMode.nameEn} — {selectedMode.nameJp}
                </h2>
              </div>
              <span
                className={`text-xs ${
                  selectedMode.id === 'cadence' ? 'text-wisteria' : 'text-ink-muted'
                }`}
              >
                {selectedMode.cadenceLabel}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedMode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: KOTO_EASE }}
                className="mt-6"
              >
                {selectedMode.id === 'script' ? (
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={[
                          'w-32 h-32 rounded-[4px] border border-plum-line-strong bg-mineral flex items-center justify-center',
                          previewGridOn ? 'kanji-grid-paper' : '',
                        ].join(' ')}
                      >
                        <span className="font-serif text-[76px] leading-none text-night-plum">
                          言
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewGridOn((v) => !v)}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-night-plum cursor-pointer py-1 px-2 rounded-[4px] hover:bg-paper-tint"
                      >
                        <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{previewGridOn ? 'Hide Balance Grid' : 'Show Balance Grid'}</span>
                      </button>
                    </div>

                    <div className="space-y-3 text-sm">
                      <p className="text-xs text-ink-muted">{selectedMode.samplePreview.kicker}</p>
                      <p className="font-serif text-2xl text-night-plum">
                        <FuriganaText
                          segments={selectedMode.samplePreview.japanese}
                          policy={sessionConfig.furiganaPolicy}
                        />
                      </p>
                      <p className="text-sm text-ink-secondary">
                        {selectedMode.samplePreview.gloss} ({selectedMode.samplePreview.romanization})
                      </p>
                      <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-plum-line">
                        {selectedMode.methodologyNote}
                      </p>
                    </div>
                  </div>
                ) : null}

                {selectedMode.id === 'reading' ? (
                  <div className="space-y-4">
                    <p className="text-xs text-ink-muted">
                      {selectedMode.samplePreview.kicker} · Furigana set to{' '}
                      <span className="text-night-plum font-medium">
                        {sessionConfig.furiganaPolicy}
                      </span>
                      {sessionConfig.furiganaPolicy === 'tap'
                        ? ' (tap dotted kanji to reveal reading)'
                        : ''}
                    </p>
                    <div className="p-5 bg-mineral rounded-[4px] border border-plum-line">
                      <p className="font-serif text-2xl sm:text-[26px] text-night-plum">
                        <FuriganaText
                          segments={selectedMode.samplePreview.japanese}
                          policy={sessionConfig.furiganaPolicy}
                        />
                      </p>
                    </div>
                    <p className="text-sm text-ink-secondary">
                      {selectedMode.samplePreview.gloss}
                    </p>
                    <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-plum-line">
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
                                ? 'bg-persimmon text-night-plum font-medium border-persimmon'
                                : 'bg-night-plum-elevated text-paper border-dark-line hover:border-brass',
                            ].join(' ')}
                          >
                            {word.surface} · {word.reading}
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-5 bg-night-plum-elevated rounded-[4px] border border-dark-line">
                      <PitchAccentLine word={selectedPitchWord} dark />
                    </div>
                  </div>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>

          <p
            className={`relative z-10 text-xs mt-6 pt-4 border-t ${
              selectedMode.id === 'cadence'
                ? 'border-dark-line text-wisteria'
                : 'border-plum-line text-ink-muted'
            }`}
          >
            Session settings carry directly into the interactive Lesson view.
          </p>
        </EditorialCard>

        {/* Session Cadence Configurator (5 cols) */}
        <EditorialCard variant="paper" padding="lg" className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="pb-4 border-b border-plum-line">
              <p className="text-xs text-mulberry font-medium">04. Session Parameters</p>
              <h2 className="font-serif text-xl font-medium text-night-plum mt-0.5">
                Configure Study Cadence
              </h2>
            </div>

            <fieldset>
              <legend className="text-xs font-medium text-ink-secondary mb-2.5">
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
                        'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                        active
                          ? 'bg-mulberry text-paper border-mulberry'
                          : 'bg-mineral text-ink border-plum-line hover:border-mulberry',
                      ].join(' ')}
                    >
                      {mins} min
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-medium text-ink-secondary mb-2.5">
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
                        'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                        active
                          ? 'bg-persimmon-soft border-persimmon-deep text-night-plum'
                          : 'bg-mineral border-plum-line text-ink hover:border-mulberry',
                      ].join(' ')}
                    >
                      <div>
                        <div className="text-xs font-medium">{opt.label}</div>
                        <div className="text-[11px] text-ink-muted">{opt.desc}</div>
                      </div>
                      {active ? (
                        <Check className="w-4 h-4 text-persimmon-deep shrink-0" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-medium text-ink-secondary mb-2.5">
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
                        'focus-visible:outline-2 focus-visible:outline-persimmon-deep',
                        active
                          ? 'bg-night-plum text-paper border-night-plum'
                          : 'bg-mineral text-ink border-plum-line hover:border-mulberry',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-8 pt-5 border-t border-plum-line">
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
