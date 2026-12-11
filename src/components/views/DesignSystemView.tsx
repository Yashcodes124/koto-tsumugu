import React, { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import type { CuratedLesson, FuriganaPolicy } from '../../types/koto';
import {
  COLOR_TOKENS,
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
import { FuriganaText } from '../lesson/FuriganaText';
import { PitchAccentLine } from '../lesson/PitchAccentLine';

export interface DesignSystemViewProps {
  lessons: CuratedLesson[];
  onOpenLesson: (lesson: CuratedLesson) => void;
}

type SystemTab = 'color' | 'typography' | 'components';

const SANDBOX_PASSAGE = [
  { text: '余白', reading: 'よはく' },
  { text: 'は' },
  { text: '何', reading: 'なに' },
  { text: 'もない' },
  { text: '空間', reading: 'くうかん' },
  { text: 'ではなく、' },
  { text: '言葉', reading: 'ことば' },
  { text: 'が' },
  { text: '息', reading: 'いき' },
  { text: 'をするための' },
  { text: '間', reading: 'ま' },
  { text: 'である。' },
];

export function DesignSystemView({ lessons, onOpenLesson }: DesignSystemViewProps) {
  const [activeTab, setActiveTab] = useState<SystemTab>('color');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Typography sandbox state
  const [writingDirection, setWritingDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [sandboxFurigana, setSandboxFurigana] = useState<FuriganaPolicy>('always');
  const [sandboxLarge, setSandboxLarge] = useState(false);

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
      {/* Specification Header */}
      <header className="border-b border-hairline pb-7">
        <p className="text-xs text-ash">Phase 1 Design Foundation · Living Specification</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mt-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-sumi">
              KOTO Design System
            </h1>
            <p className="text-sm sm:text-base text-graphite mt-2 max-w-2xl leading-relaxed">
              Rooted in Japanese editorial bookmaking—balancing generous{' '}
              <span className="font-serif text-sumi">間 (Ma)</span> negative space, hairline
              grids, and archival pigment discipline for calm language acquisition.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Design system sections"
            className="inline-flex items-center p-1 bg-mist rounded-[4px] border border-hairline self-start md:self-auto"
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
                    'focus-visible:outline-2 focus-visible:outline-aizome',
                    active
                      ? 'bg-paper text-sumi shadow-[0_1px_2px_rgba(20,22,21,0.06)]'
                      : 'text-graphite hover:text-sumi',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* TAB 1: COLOR & SPATIAL SYSTEM */}
      {activeTab === 'color' ? (
        <div className="space-y-10">
          {/* 60-30-10 Allocation Strip */}
          <EditorialCard variant="paper" padding="lg">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-hairline">
              <div>
                <h2 className="font-serif text-xl font-medium text-sumi">
                  60 / 30 / 10 Archival Color Allocation
                </h2>
                <p className="text-xs text-graphite mt-1">
                  Cool-neutral Shironeri paper canvas keeps eyes rested during long Kanji study;
                  Aizome indigo concentrates strictly on primary actions.
                </p>
              </div>
              <span className="font-mono text-xs text-ash">WCAG AA / AAA Verified</span>
            </div>

            <div className="mt-6 flex h-9 rounded-[4px] overflow-hidden border border-hairline">
              <div
                className="w-[60%] bg-washi flex items-center px-3 text-xs text-sumi font-mono border-r border-hairline"
                title="60% Neutral Washi & Paper Canvas"
              >
                60% Canvas
              </div>
              <div
                className="w-[30%] bg-sumi text-white flex items-center px-3 text-xs font-mono border-r border-hairline"
                title="30% Sumi Ink, Graphite & Hairline Structure"
              >
                30% Sumi
              </div>
              <div
                className="w-[10%] bg-aizome text-white flex items-center justify-center text-xs font-mono whitespace-nowrap px-1"
                title="10% Aizome Indigo & Shu Seal Accent"
              >
                10% Ink
              </div>
            </div>
          </EditorialCard>

          {/* Interactive Color Token Grid */}
          <section aria-labelledby="color-tokens-heading">
            <h2 id="color-tokens-heading" className="font-serif text-xl font-medium text-sumi mb-4">
              Pigment & Semantic Tokens
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {COLOR_TOKENS.map((item) => {
                const ratio = getContrastRatio(item.hex, item.pairedAgainstHex);
                const grade = getWcagGrade(ratio);
                const isCopied = copiedHex === item.hex;

                return (
                  <EditorialCard key={item.token} variant="paper" padding="md" className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-14 h-14 rounded-[4px] border border-hairline-strong shrink-0"
                          style={{ backgroundColor: item.hex }}
                          aria-hidden="true"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-ash">{item.budgetGroup}</p>
                          <h3 className="font-serif text-base font-medium text-sumi mt-0.5">
                            {item.name}
                          </h3>
                          <p className="text-xs text-graphite">{item.japaneseName}</p>
                        </div>
                      </div>

                      <p className="text-xs text-graphite leading-relaxed mt-4">{item.role}</p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-hairline flex items-center justify-between gap-2 text-xs">
                      <div className="font-mono tabular-nums text-sumi min-w-0">
                        <div>{item.hex}</div>
                        <div className="text-[11px] text-ash mt-0.5">
                          {ratio}:1 ({grade}) vs {item.pairedAgainstLabel}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyHex(item.hex)}
                        aria-label={`Copy hex color ${item.hex} for ${item.name}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-[3px] text-xs text-aizome hover:bg-aizome-soft cursor-pointer focus-visible:outline-2 focus-visible:outline-aizome whitespace-nowrap shrink-0"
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

          {/* Spatial Rhythm (Ma) Specification */}
          <EditorialCard variant="paper" padding="lg">
            <h2 className="font-serif text-xl font-medium text-sumi">
              Spatial Rhythm & Structural Rules
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5 pt-5 border-t border-hairline text-sm">
              <div>
                <p className="font-mono text-xs text-ash">Radius Scale</p>
                <p className="font-medium text-sumi mt-1">4px controls · 6px editorial sheets</p>
                <p className="text-xs text-graphite mt-1.5 leading-relaxed">
                  Crisp, book-like corners avoid bubbly SaaS softness while staying tactile on touch screens.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-ash">Single-Level Elevation</p>
                <p className="font-medium text-sumi mt-1">1px hairline #DFE2DD borders</p>
                <p className="text-xs text-graphite mt-1.5 leading-relaxed">
                  Content groups separate via generous whitespace margins (24–48px) and fine rules, never stacked drop shadows or cards inside cards.
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-ash">Touch & Motion Budget</p>
                <p className="font-medium text-sumi mt-1">≥40px desktop · ≥44px mobile · 150ms</p>
                <p className="text-xs text-graphite mt-1.5 leading-relaxed">
                  Compositor-only transforms and opacity transitions respect reduced-motion preferences.
                </p>
              </div>
            </div>
          </EditorialCard>
        </div>
      ) : null}

      {/* TAB 2: TYPOGRAPHY & JAPANESE TYPESETTING */}
      {activeTab === 'typography' ? (
        <div className="space-y-10">
          {/* Interactive Japanese Typesetting Sandbox */}
          <EditorialCard variant="paper" padding="lg">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-hairline">
              <div>
                <p className="text-xs text-ash">Interactive Specimen</p>
                <h2 className="font-serif text-xl font-medium text-sumi mt-0.5">
                  Japanese Typesetting & Furigana Sandbox
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex p-1 bg-mist rounded-[4px] border border-hairline">
                  <button
                    type="button"
                    aria-pressed={writingDirection === 'horizontal'}
                    onClick={() => setWritingDirection('horizontal')}
                    className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
                      writingDirection === 'horizontal' ? 'bg-paper text-sumi' : 'text-graphite'
                    }`}
                  >
                    Horizontal (横書き)
                  </button>
                  <button
                    type="button"
                    aria-pressed={writingDirection === 'vertical'}
                    onClick={() => setWritingDirection('vertical')}
                    className={`px-3 py-1 text-xs font-medium rounded-[3px] cursor-pointer whitespace-nowrap ${
                      writingDirection === 'vertical' ? 'bg-paper text-sumi' : 'text-graphite'
                    }`}
                  >
                    Vertical (縦書き)
                  </button>
                </div>

                <div className="inline-flex p-1 bg-mist rounded-[4px] border border-hairline">
                  {(['always', 'tap', 'hidden'] as FuriganaPolicy[]).map((pol) => (
                    <button
                      key={pol}
                      type="button"
                      aria-pressed={sandboxFurigana === pol}
                      onClick={() => setSandboxFurigana(pol)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-[3px] capitalize cursor-pointer whitespace-nowrap ${
                        sandboxFurigana === pol ? 'bg-paper text-sumi' : 'text-graphite'
                      }`}
                    >
                      {pol}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-pressed={sandboxLarge}
                  onClick={() => setSandboxLarge((v) => !v)}
                  className="px-3 py-1.5 text-xs border border-hairline rounded-[4px] bg-washi text-sumi hover:border-hairline-strong cursor-pointer whitespace-nowrap"
                >
                  {sandboxLarge ? 'Standard Scale' : 'Large Editorial Scale'}
                </button>
              </div>
            </div>

            <div className="mt-6 p-6 sm:p-8 bg-washi rounded-[4px] border border-hairline min-h-[210px] flex items-center justify-center overflow-x-auto">
              <div
                className={[
                  'font-serif text-sumi',
                  writingDirection === 'vertical'
                    ? 'writing-vertical h-[220px] tracking-[0.12em] leading-[2.4]'
                    : 'max-w-2xl tracking-[0.04em]',
                  sandboxLarge ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl',
                ].join(' ')}
              >
                <FuriganaText segments={SANDBOX_PASSAGE} policy={sandboxFurigana} />
              </div>
            </div>
            <p className="text-xs text-ash mt-3">
              Translation: “Whitespace is not empty space; it is the pause (Ma) that allows words to breathe.”
            </p>
          </EditorialCard>

          {/* 2+1 Type Hierarchy Table */}
          <EditorialCard variant="paper" padding="lg">
            <div className="pb-4 border-b border-hairline">
              <h2 className="font-serif text-xl font-medium text-sumi">
                2+1 Typeface Specification
              </h2>
              <p className="text-xs text-graphite mt-1">
                Shippori Mincho for literary gravity, Zen Kaku Gothic New for bilingual UI clarity,
                and IBM Plex Mono strictly for tabular metrics and design tokens.
              </p>
            </div>

            <div className="divide-y divide-hairline mt-2">
              {TYPOGRAPHY_SCALE.map((row) => (
                <div
                  key={row.role}
                  className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="lg:col-span-4">
                    <p className="text-sm font-medium text-sumi">{row.role}</p>
                    <p className="font-mono text-xs text-ash mt-1">
                      {row.font} · {row.weight}
                    </p>
                    <p className="font-mono text-[11px] text-ash mt-0.5 tabular-nums">
                      Size {row.size} · LH {row.leading} · Track {row.tracking}
                    </p>
                  </div>
                  <div className="lg:col-span-8 space-y-1">
                    <p
                      className={
                        row.font === 'Shippori Mincho'
                          ? row.role.includes('Display')
                            ? 'font-serif text-2xl sm:text-3xl text-sumi font-medium'
                            : 'font-serif text-xl text-sumi font-medium'
                          : row.font === 'IBM Plex Mono'
                            ? 'font-mono text-sm tabular-nums text-sumi'
                            : row.role.includes('Metadata')
                              ? 'text-xs font-medium text-graphite'
                              : 'text-base text-sumi'
                      }
                    >
                      {row.sampleEn}
                    </p>
                    <p
                      className={
                        row.font === 'Shippori Mincho'
                          ? 'font-serif text-lg text-graphite'
                          : row.font === 'IBM Plex Mono'
                            ? 'font-mono text-xs text-ash'
                            : 'text-sm text-graphite'
                      }
                    >
                      {row.sampleJp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </EditorialCard>
        </div>
      ) : null}

      {/* TAB 3: REUSABLE COMPONENT LIBRARY */}
      {activeTab === 'components' ? (
        <div className="space-y-8">
          {/* Buttons Matrix */}
          <EditorialCard variant="paper" padding="lg">
            <div className="pb-4 border-b border-hairline">
              <h2 className="font-serif text-xl font-medium text-sumi">Buttons & Interactive Actions</h2>
              <p className="text-xs text-graphite mt-1">
                Plain human labels, single-line discipline, 2:1 horizontal-to-vertical padding, and 150ms easing.
              </p>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <p className="text-xs text-ash mb-3">Variants</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" iconRight={<ArrowRight className="w-4 h-4" />}>
                    Primary Action
                  </Button>
                  <Button variant="secondary">Secondary Outline</Button>
                  <Button variant="ghost">Editorial Ghost</Button>
                  <Button variant="seal">Seal Accent</Button>
                  <Button variant="primary" disabled>
                    Disabled State
                  </Button>
                </div>
              </div>

              <div className="pt-5 border-t border-hairline">
                <p className="text-xs text-ash mb-3">Sizes</p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Small (sm)
                  </Button>
                  <Button variant="secondary" size="md">
                    Medium (md)
                  </Button>
                  <Button variant="secondary" size="lg">
                    Large (lg)
                  </Button>
                </div>
              </div>
            </div>
          </EditorialCard>

          {/* Progress Indicators Interactive Lab */}
          <EditorialCard variant="paper" padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
              <div>
                <h2 className="font-serif text-xl font-medium text-sumi">Progress Indicators</h2>
                <p className="text-xs text-graphite mt-1">
                  Architectural hairlines, circular mastery gauges, and Japanese archive book spines.
                </p>
              </div>
              <label className="flex items-center gap-3 text-xs text-graphite">
                <span>Test Progress:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={demoProgress}
                  onChange={(e) => setDemoProgress(Number(e.target.value))}
                  aria-label="Adjust sample progress percentage"
                  className="accent-aizome w-28 cursor-pointer"
                />
                <span className="font-mono tabular-nums text-sumi w-9">{demoProgress}%</span>
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6 items-center">
              <div className="space-y-4">
                <LinearProgress
                  value={demoProgress}
                  label="Aizome Active Track"
                  tone="aizome"
                />
                <LinearProgress
                  value={Math.min(100, demoProgress + 18)}
                  label="Tokiwa Mastered Track"
                  tone="tokiwa"
                />
              </div>

              <div className="flex justify-start lg:justify-center">
                <MasteryRing
                  value={demoProgress}
                  label="Volume I Mastery"
                  sublabel="Computed in tabular figures"
                />
              </div>

              <div>
                <VolumeSpineProgress lessons={lessons} onSelectLesson={onOpenLesson} />
              </div>
            </div>
          </EditorialCard>

          {/* Lesson Components Specimen */}
          <EditorialCard variant="paper" padding="lg">
            <div className="pb-4 border-b border-hairline">
              <h2 className="font-serif text-xl font-medium text-sumi">
                Japanese Lesson Primitives
              </h2>
              <p className="text-xs text-graphite mt-1">
                Pitch-accent SVG contour renderer and semantic ruby furigana disclosure.
              </p>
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
                      className={`px-3 py-1.5 text-xs rounded-[4px] border cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-aizome text-white border-aizome'
                          : 'bg-washi text-sumi border-hairline hover:border-hairline-strong'
                      }`}
                    >
                      {pw.surface} · {pw.reading}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 bg-washi rounded-[4px] border border-hairline">
                <PitchAccentLine word={activePitchWord} />
              </div>
            </div>
          </EditorialCard>
        </div>
      ) : null}
    </div>
  );
}
