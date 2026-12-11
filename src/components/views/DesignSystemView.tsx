import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import type { CuratedLesson, FuriganaPolicy } from '../../types/koto';
import {
  COLOR_TOKENS,
  KOTO_IMAGES,
  SAMPLE_PITCH_WORDS,
  TYPOGRAPHY_SCALE,
} from '../../data/kotoData';
import { getContrastRatio, getWcagGrade } from '../../utils/studyLogic';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import {
  LinearProgress,
  MasteryRing,
  VolumeSpineProgress,
} from '../ui/ProgressIndicators';
import { KOTO_EASE, WashiAtmosphereLayer } from '../ui/MotionPrimitives';
import { FuriganaText } from '../lesson/FuriganaText';
import { PitchAccentLine } from '../lesson/PitchAccentLine';

export interface DesignSystemViewProps {
  lessons: CuratedLesson[];
  onOpenLesson: (lesson: CuratedLesson) => void;
}

type SystemTab = 'color' | 'typography' | 'components';

const SANDBOX_PASSAGE = [
  { text: '雨', reading: 'あめ' },
  { text: 'の' },
  { text: '後', reading: 'あと' },
  { text: '、' },
  { text: '紫', reading: 'むらさき' },
  { text: 'の' },
  { text: '余白', reading: 'よはく' },
  { text: 'に' },
  { text: '言葉', reading: 'ことば' },
  { text: 'が' },
  { text: '静', reading: 'しず' },
  { text: 'かに' },
  { text: '澄', reading: 'す' },
  { text: 'む。' },
];

export function DesignSystemView({ lessons, onOpenLesson }: DesignSystemViewProps) {
  const [activeTab, setActiveTab] = useState<SystemTab>('color');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Typography sandbox state
  const [writingDirection, setWritingDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [sandboxFurigana, setSandboxFurigana] = useState<FuriganaPolicy>('always');
  const [sandboxLarge, setSandboxLarge] = useState(false);
  const [sandboxDarkSurface, setSandboxDarkSurface] = useState(false);

  // Component lab state
  const [demoProgress, setDemoProgress] = useState(68);
  const [demoPitchId, setDemoPitchId] = useState(SAMPLE_PITCH_WORDS[1].id);
  const activePitchWord =
    SAMPLE_PITCH_WORDS.find((w) => w.id === demoPitchId) ?? SAMPLE_PITCH_WORDS[0];

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Fallback gracefully when clipboard permissions are restricted
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-10">
      {/* Night Plum Identity Header */}
      <header className="relative overflow-hidden rounded-[8px] bg-night-plum text-paper border border-dark-line px-6 py-9 sm:px-10 sm:py-11">
        <img
          src={KOTO_IMAGES.modeScript}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-lighten"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#281F30]/96 via-[#281F30]/86 to-[#4D3656]/60"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs text-brass">
              Phase 1.5 Visual Identity · Living Specification
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-paper mt-2">
              KOTO — Murasaki After Rain
            </h1>
            <p className="text-sm sm:text-base text-paper/82 mt-2.5 max-w-2xl leading-relaxed">
              Contemporary Kyoto atmosphere translated into warm mineral paper, night plum
              shadows, deep mulberry panels, lantern persimmon actions, moss calm, and aged brass
              hairlines—preserving <span className="font-serif text-brass">間 (Ma)</span> clarity.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Design system sections"
            className="inline-flex items-center p-1 bg-night-plum-elevated rounded-[4px] border border-brass/30 self-start md:self-auto"
          >
            {(
              [
                { id: 'color', label: 'Color & Ma' },
                { id: 'typography', label: 'Typography' },
                { id: 'components', label: 'Components' },
              ] as { id: SystemTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={[
                    'px-3.5 py-2 text-xs font-medium rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-brass',
                    active
                      ? 'bg-paper text-night-plum'
                      : 'text-wisteria hover:text-paper',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {/* TAB 1: COLOR & SPATIAL SYSTEM */}
        {activeTab === 'color' ? (
          <motion.div
            key="tab-color"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.26, ease: KOTO_EASE }}
            className="space-y-10"
          >
            {/* Deliberate Pigment Distribution */}
            <EditorialCard variant="paper" padding="lg">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-plum-line">
                <div>
                  <h2 className="font-serif text-xl font-medium text-night-plum">
                    Deliberate Pigment Distribution
                  </h2>
                  <p className="text-xs text-ink-secondary mt-1">
                    Warm paper anchors extended reading; Night Plum and Deep Mulberry ground
                    prominent editorial sections; Persimmon, Moss, and Brass signal purpose rather
                    than decoration.
                  </p>
                </div>
                <span className="font-mono text-xs text-mulberry">WCAG AA / AAA Verified</span>
              </div>

              <div className="mt-6 flex h-10 rounded-[4px] overflow-hidden border border-plum-line">
                <div className="w-[52%] bg-mineral text-ink flex items-center px-3 text-xs font-mono border-r border-plum-line whitespace-nowrap">
                  Paper Grounds
                </div>
                <div className="w-[26%] bg-night-plum text-paper flex items-center px-3 text-xs font-mono border-r border-dark-line whitespace-nowrap">
                  Plum & Mulberry
                </div>
                <div className="w-[10%] bg-persimmon text-night-plum font-medium flex items-center justify-center text-xs font-mono whitespace-nowrap">
                  Kaki
                </div>
                <div className="w-[7%] bg-moss text-paper flex items-center justify-center text-xs font-mono whitespace-nowrap">
                  Moss
                </div>
                <div className="w-[5%] bg-brass text-night-plum flex items-center justify-center text-xs font-mono whitespace-nowrap">
                  Au
                </div>
              </div>

              {/* Surface Pairing Demonstration */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="relative overflow-hidden rounded-[6px] border border-plum-line bg-paper p-5">
                  <WashiAtmosphereLayer opacityClass="opacity-[0.3]" />
                  <div className="relative z-10">
                    <p className="text-xs font-mono text-moss-ink">Reading Surface · Explore</p>
                    <p className="font-serif text-lg text-night-plum mt-1">
                      Warm Soft Paper + Moss
                    </p>
                    <p className="text-xs text-ink-secondary mt-1">
                      Used for extended passages, gentle discovery, and furigana legibility.
                    </p>
                  </div>
                </div>

                <div className="rounded-[6px] border border-brass/35 bg-mulberry text-paper p-5">
                  <p className="text-xs font-mono text-brass">Academy Surface</p>
                  <p className="font-serif text-lg text-paper mt-1">Deep Mulberry + Brass</p>
                  <p className="text-xs text-paper/82 mt-1">
                    Frames structured JLPT tracks and high-hierarchy editorial anchors.
                  </p>
                </div>

                <div className="rounded-[6px] border border-dark-line bg-night-plum text-paper p-5">
                  <p className="text-xs font-mono text-persimmon">Evening Chamber</p>
                  <p className="font-serif text-lg text-paper mt-1">Night Plum + Persimmon</p>
                  <p className="text-xs text-wisteria mt-1">
                    Hero atmosphere, Kanji exhibition prints, and glowing acoustic contours.
                  </p>
                </div>
              </div>
            </EditorialCard>

            {/* Interactive 9-Pigment Token Grid */}
            <section aria-labelledby="color-tokens-heading">
              <h2
                id="color-tokens-heading"
                className="font-serif text-xl font-medium text-night-plum mb-4"
              >
                Murasaki After Rain — Pigment Tokens
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {COLOR_TOKENS.map((item) => {
                  const ratio = getContrastRatio(item.hex, item.pairedAgainstHex);
                  const grade = getWcagGrade(ratio);
                  const isCopied = copiedHex === item.hex;

                  return (
                    <EditorialCard
                      key={item.token}
                      variant="paper"
                      padding="md"
                      className="flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className="w-14 h-14 rounded-[4px] border border-plum-line-strong shrink-0"
                            style={{ backgroundColor: item.hex }}
                            aria-hidden="true"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-mulberry font-medium">
                              {item.budgetGroup}
                            </p>
                            <h3 className="font-serif text-base font-medium text-night-plum mt-0.5">
                              {item.name}
                            </h3>
                            <p className="text-xs text-ink-secondary">{item.japaneseName}</p>
                          </div>
                        </div>

                        <p className="text-xs text-ink-secondary leading-relaxed mt-4">
                          {item.role}
                        </p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-plum-line flex items-center justify-between gap-2 text-xs">
                        <div className="font-mono tabular-nums text-night-plum min-w-0">
                          <div>{item.hex}</div>
                          <div className="text-[11px] text-ink-muted mt-0.5">
                            {ratio}:1 ({grade}) vs {item.pairedAgainstLabel}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyHex(item.hex)}
                          aria-label={`Copy hex color ${item.hex} for ${item.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-xs text-persimmon-deep hover:bg-persimmon-soft cursor-pointer focus-visible:outline-2 focus-visible:outline-persimmon-deep whitespace-nowrap shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </EditorialCard>
                  );
                })}
              </div>
            </section>
          </motion.div>
        ) : null}

        {/* TAB 2: TYPOGRAPHY & JAPANESE TYPESETTING */}
        {activeTab === 'typography' ? (
          <motion.div
            key="tab-typography"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.26, ease: KOTO_EASE }}
            className="space-y-10"
          >
            <EditorialCard variant="paper" padding="lg">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-plum-line">
                <div>
                  <p className="text-xs text-mulberry font-medium">Interactive Specimen</p>
                  <h2 className="font-serif text-xl font-medium text-night-plum mt-0.5">
                    Japanese Typesetting & Furigana Sandbox
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex p-1 bg-paper-tint rounded-[4px] border border-plum-line">
                    <button
                      type="button"
                      aria-pressed={writingDirection === 'horizontal'}
                      onClick={() => setWritingDirection('horizontal')}
                      className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
                        writingDirection === 'horizontal'
                          ? 'bg-paper text-night-plum'
                          : 'text-ink-secondary'
                      }`}
                    >
                      Horizontal (横書き)
                    </button>
                    <button
                      type="button"
                      aria-pressed={writingDirection === 'vertical'}
                      onClick={() => setWritingDirection('vertical')}
                      className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
                        writingDirection === 'vertical'
                          ? 'bg-paper text-night-plum'
                          : 'text-ink-secondary'
                      }`}
                    >
                      Vertical (縦書き)
                    </button>
                  </div>

                  <div className="inline-flex p-1 bg-paper-tint rounded-[4px] border border-plum-line">
                    {(['always', 'tap', 'hidden'] as FuriganaPolicy[]).map((pol) => (
                      <button
                        key={pol}
                        type="button"
                        aria-pressed={sandboxFurigana === pol}
                        onClick={() => setSandboxFurigana(pol)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-[3px] capitalize cursor-pointer whitespace-nowrap ${
                          sandboxFurigana === pol
                            ? 'bg-paper text-night-plum'
                            : 'text-ink-secondary'
                        }`}
                      >
                        {pol}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-pressed={sandboxDarkSurface}
                    onClick={() => setSandboxDarkSurface((v) => !v)}
                    className="px-3 py-1.5 text-xs border border-plum-line rounded-[4px] bg-mineral text-ink hover:border-mulberry cursor-pointer whitespace-nowrap"
                  >
                    {sandboxDarkSurface ? 'Switch to Paper' : 'Night Plum Surface'}
                  </button>

                  <button
                    type="button"
                    aria-pressed={sandboxLarge}
                    onClick={() => setSandboxLarge((v) => !v)}
                    className="px-3 py-1.5 text-xs border border-plum-line rounded-[4px] bg-mineral text-ink hover:border-mulberry cursor-pointer whitespace-nowrap"
                  >
                    {sandboxLarge ? 'Standard Scale' : 'Large Scale'}
                  </button>
                </div>
              </div>

              <div
                className={[
                  'mt-6 p-6 sm:p-8 rounded-[6px] border min-h-[220px] flex items-center justify-center overflow-x-auto transition-colors duration-200',
                  sandboxDarkSurface
                    ? 'bg-night-plum border-dark-line text-paper'
                    : 'bg-mineral border-plum-line text-night-plum',
                ].join(' ')}
              >
                <div
                  className={[
                    'font-serif',
                    writingDirection === 'vertical'
                      ? 'writing-vertical h-[220px] tracking-[0.12em] leading-[2.4]'
                      : 'max-w-2xl tracking-[0.04em]',
                    sandboxLarge ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl',
                  ].join(' ')}
                >
                  <FuriganaText
                    segments={SANDBOX_PASSAGE}
                    policy={sandboxFurigana}
                    dark={sandboxDarkSurface}
                  />
                </div>
              </div>
              <p className="text-xs text-ink-muted mt-3">
                Translation: “After the rain, words grow clear within violet negative space.”
              </p>
            </EditorialCard>

            <EditorialCard variant="paper" padding="lg">
              <div className="pb-4 border-b border-plum-line">
                <h2 className="font-serif text-xl font-medium text-night-plum">
                  2+1 Typeface Specification
                </h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Shippori Mincho for literary gravity, Zen Kaku Gothic New for bilingual UI
                  clarity, and IBM Plex Mono strictly for tabular figures and design tokens.
                </p>
              </div>

              <div className="divide-y divide-plum-line mt-2">
                {TYPOGRAPHY_SCALE.map((row) => (
                  <div
                    key={row.role}
                    className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                  >
                    <div className="lg:col-span-4">
                      <p className="text-sm font-medium text-night-plum">{row.role}</p>
                      <p className="font-mono text-xs text-mulberry mt-1">
                        {row.font} · {row.weight}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted mt-0.5 tabular-nums">
                        Size {row.size} · LH {row.leading} · Track {row.tracking}
                      </p>
                    </div>
                    <div className="lg:col-span-8 space-y-1">
                      <p
                        className={
                          row.font === 'Shippori Mincho'
                            ? row.role.includes('Display')
                              ? 'font-serif text-2xl sm:text-3xl text-night-plum font-medium'
                              : 'font-serif text-xl text-night-plum font-medium'
                            : row.font === 'IBM Plex Mono'
                              ? 'font-mono text-sm tabular-nums text-night-plum'
                              : row.role.includes('Metadata')
                                ? 'text-xs font-medium text-ink-secondary'
                                : 'text-base text-ink'
                        }
                      >
                        {row.sampleEn}
                      </p>
                      <p
                        className={
                          row.font === 'Shippori Mincho'
                            ? 'font-serif text-lg text-ink-secondary'
                            : row.font === 'IBM Plex Mono'
                              ? 'font-mono text-xs text-ink-muted'
                              : 'text-sm text-ink-secondary'
                        }
                      >
                        {row.sampleJp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </EditorialCard>
          </motion.div>
        ) : null}

        {/* TAB 3: REUSABLE COMPONENT LIBRARY */}
        {activeTab === 'components' ? (
          <motion.div
            key="tab-components"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.26, ease: KOTO_EASE }}
            className="space-y-8"
          >
            {/* Buttons Matrix */}
            <EditorialCard variant="paper" padding="lg">
              <div className="pb-4 border-b border-plum-line">
                <h2 className="font-serif text-xl font-medium text-night-plum">
                  Buttons & Tactile Actions
                </h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Persimmon primary actions, Deep Mulberry Academy controls, and luminous Night
                  Plum hero seals—every pairing WCAG AA verified.
                </p>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="text-xs text-ink-muted mb-3">Paper Surface Variants</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="primary" iconRight={<ArrowRight className="w-4 h-4" />}>
                      Persimmon Primary
                    </Button>
                    <Button variant="mulberry">Deep Mulberry</Button>
                    <Button variant="secondary">Soft Paper Outline</Button>
                    <Button variant="ghost">Editorial Ghost</Button>
                    <Button variant="primary" disabled>
                      Disabled
                    </Button>
                  </div>
                </div>

                <div className="p-5 rounded-[6px] bg-night-plum border border-dark-line">
                  <p className="text-xs text-brass mb-3">Night Plum Hero Variants</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="seal" iconRight={<ArrowRight className="w-4 h-4" />}>
                      Lantern Seal CTA
                    </Button>
                    <Button variant="darkSecondary">Brass-Trim Secondary</Button>
                  </div>
                </div>
              </div>
            </EditorialCard>

            {/* Animated Progress Indicators */}
            <EditorialCard variant="paper" padding="lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-plum-line">
                <div>
                  <h2 className="font-serif text-xl font-medium text-night-plum">
                    Animated Progress Indicators
                  </h2>
                  <p className="text-xs text-ink-secondary mt-1">
                    Motion-driven linear tracks, SVG mastery gauges, and archive book spines.
                  </p>
                </div>
                <label className="flex items-center gap-3 text-xs text-ink-secondary">
                  <span>Test Progress:</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={demoProgress}
                    onChange={(e) => setDemoProgress(Number(e.target.value))}
                    aria-label="Adjust sample progress percentage"
                    className="accent-persimmon-deep w-28 cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-night-plum w-9">
                    {demoProgress}%
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6 items-center">
                <div className="space-y-4">
                  <LinearProgress
                    value={demoProgress}
                    label="Persimmon Active Track"
                    tone="persimmon"
                  />
                  <LinearProgress
                    value={Math.min(100, demoProgress + 16)}
                    label="Moss Mastered Track"
                    tone="moss"
                  />
                  <LinearProgress
                    value={Math.max(10, demoProgress - 12)}
                    label="Mulberry Academy Track"
                    tone="mulberry"
                  />
                </div>

                <div className="flex justify-start lg:justify-center">
                  <MasteryRing
                    value={demoProgress}
                    label="Volume I Mastery"
                    sublabel="Animated tabular gauge"
                    tone="mulberry"
                  />
                </div>

                <div>
                  <VolumeSpineProgress lessons={lessons} onSelectLesson={onOpenLesson} />
                </div>
              </div>
            </EditorialCard>

            {/* Pitch Accent Specimen */}
            <EditorialCard variant="night-plum" padding="lg">
              <div className="pb-4 border-b border-dark-line">
                <p className="text-xs text-brass">Japanese Acoustic Primitive</p>
                <h2 className="font-serif text-xl font-medium text-paper mt-0.5">
                  Tokyo Pitch-Accent Contour (Night Plum Edition)
                </h2>
              </div>

              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  {SAMPLE_PITCH_WORDS.map((pw) => {
                    const active = pw.id === activePitchWord.id;
                    return (
                      <button
                        key={pw.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDemoPitchId(pw.id)}
                        className={`px-3 py-1.5 text-xs rounded-[4px] border cursor-pointer whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-persimmon text-night-plum font-medium border-persimmon'
                            : 'bg-night-plum-elevated text-paper border-dark-line hover:border-brass'
                        }`}
                      >
                        {pw.surface} · {pw.reading}
                      </button>
                    );
                  })}
                </div>

                <div className="p-5 bg-night-plum-elevated rounded-[6px] border border-dark-line">
                  <PitchAccentLine word={activePitchWord} dark />
                </div>
              </div>
            </EditorialCard>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
