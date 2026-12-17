import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Hash,
  Pause,
  Play,
  RotateCcw,
  Turtle,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { KanjiEntry } from '../../types/curriculum';
import { KANJI_STROKE_PATHS } from '../../data/kanji/strokePaths';

interface KanjiStrokeAnimatorProps {
  kanji: KanjiEntry;
}

/** Extract the starting (x, y) anchor from an SVG M command so stroke numbers sit right at the brush origin. */
function extractPathStart(d: string): { x: number; y: number } {
  const match = d.match(/M\s*([0-9.]+)[\s,]+([0-9.]+)/i);
  if (!match) return { x: 16, y: 16 };
  return {
    x: Number.parseFloat(match[1]),
    y: Number.parseFloat(match[2]),
  };
}

export const KanjiStrokeAnimator: React.FC<KanjiStrokeAnimatorProps> = ({
  kanji,
}) => {
  const vectorPaths = useMemo(
    () => KANJI_STROKE_PATHS[kanji.character] ?? null,
    [kanji.character]
  );

  const totalSteps = vectorPaths ? vectorPaths.length : kanji.strokeSteps.length;
  const [visibleCount, setVisibleCount] = useState<number>(totalSteps);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [slowMode, setSlowMode] = useState<boolean>(false);
  const [showNumbers, setShowNumbers] = useState<boolean>(true);

  // Reset when Kanji changes
  useEffect(() => {
    setVisibleCount(totalSteps);
    setIsPlaying(false);
  }, [kanji.id, totalSteps]);

  // Step-by-step animated playback loop
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleCount >= totalSteps) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = slowMode ? 950 : 520;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(totalSteps, prev + 1));
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleCount, totalSteps, slowMode]);

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (visibleCount >= totalSteps) {
      setVisibleCount(1);
    }
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setVisibleCount(1);
    setIsPlaying(true);
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setVisibleCount((prev) => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setVisibleCount((prev) => Math.min(totalSteps, prev + 1));
  };

  const activeStepIndex = Math.max(
    0,
    Math.min(kanji.strokeSteps.length - 1, visibleCount - 1)
  );

  return (
    <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7]">
              {vectorPaths
                ? 'KanjiVG Animated Vector Tracing'
                : 'Instructional Stroke-Order Fallback'}
            </p>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                vectorPaths
                  ? 'bg-[#E0F2FE] text-[#0369A1]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {vectorPaths ? 'KanjiVG · CC BY-SA 3.0' : 'Guided Sequence'}
            </span>
          </div>
          <p className="text-xs font-bold text-[#64748B] mt-0.5">
            {kanji.strokes} verified {kanji.strokes === 1 ? 'stroke' : 'strokes'} ·{' '}
            {vectorPaths
              ? `Vector stroke ${Math.min(visibleCount, totalSteps)} / ${totalSteps}`
              : `Instructional step ${Math.min(visibleCount, totalSteps)} / ${totalSteps} (vector animation unavailable)`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
              slowMode
                ? 'bg-[#E0F2FE] border-[#38BDF8] text-[#0369A1]'
                : 'bg-[#FAF4E8] border-[#E7DCCD] text-[#475569]'
            }`}
          >
            <Turtle className="w-3.5 h-3.5" />
            {slowMode ? 'Slow' : 'Normal'}
          </button>
          {vectorPaths && (
            <button
              type="button"
              onClick={() => setShowNumbers((n) => !n)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                showNumbers
                  ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#B45309]'
                  : 'bg-[#FAF4E8] border-[#E7DCCD] text-[#475569]'
              }`}
            >
              <Hash className="w-3 h-3" />
              Numbers
            </button>
          )}
        </div>
      </div>

      {/* Animated Calligraphy Box */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative w-44 h-44 shrink-0 rounded-2xl bg-white border-2 border-[#D9C7AE] overflow-hidden shadow-inner flex items-center justify-center">
          {/* Genkoyoshi crosshair lines */}
          <svg
            viewBox="0 0 109 109"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <line
              x1="54.5"
              y1="0"
              x2="54.5"
              y2="109"
              stroke="#E7DCCD"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
            <line
              x1="0"
              y1="54.5"
              x2="109"
              y2="54.5"
              stroke="#E7DCCD"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          </svg>

          {vectorPaths ? (
            <svg
              viewBox="0 0 109 109"
              className="relative z-10 w-full h-full p-2"
              role="img"
              aria-label={`Animated stroke order for Kanji ${kanji.character}`}
            >
              {/* Faint ghost outline of all strokes */}
              {vectorPaths.map((d, idx) => (
                <path
                  key={`ghost-${idx}`}
                  d={d}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Active animated strokes */}
              {vectorPaths.slice(0, visibleCount).map((d, idx) => {
                const isLatest = idx === visibleCount - 1;
                return (
                  <motion.path
                    key={`stroke-${kanji.id}-${idx}`}
                    d={d}
                    fill="none"
                    stroke={isLatest ? '#E5484D' : '#1A2238'}
                    strokeWidth="6.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.5 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      duration: slowMode ? 0.72 : 0.38,
                      ease: 'easeInOut',
                    }}
                  />
                );
              })}

              {/* Stroke origin badges (gently separated when strokes share a corner) */}
              {showNumbers &&
                (() => {
                  const placed: { x: number; y: number }[] = [];
                  return vectorPaths.slice(0, visibleCount).map((d, idx) => {
                    const pt = extractPathStart(d);
                    let cx = Math.max(8, Math.min(101, pt.x - 3));
                    let cy = Math.max(8, Math.min(101, pt.y - 3));
                    for (const prev of placed) {
                      const dist = Math.hypot(cx - prev.x, cy - prev.y);
                      if (dist < 11) {
                        cx = Math.min(101, cx + 11);
                        cy = Math.max(8, cy - 2);
                      }
                    }
                    placed.push({ x: cx, y: cy });
                    const isLatest = idx === visibleCount - 1;
                    return (
                      <g key={`num-${idx}`}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r="5.4"
                          fill={isLatest ? '#E5484D' : '#0284C7'}
                        />
                        <text
                          x={cx}
                          y={cy + 2.1}
                          textAnchor="middle"
                          fontSize="6.2"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    );
                  });
                })()}
            </svg>
          ) : (
            <div className="relative z-10 flex flex-col items-center justify-center text-center px-2">
              <span className="font-jp text-[96px] font-bold leading-none text-[#1A2238]">
                {kanji.character}
              </span>
              <span className="mt-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 text-[10px] font-extrabold text-[#B45309]">
                Step {Math.max(1, visibleCount)} of {totalSteps}
              </span>
            </div>
          )}
        </div>

        {/* Playback Controls + Active Stroke Rule */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#E5484D] px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#B91C1C] active:translate-y-0.5 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Play Order
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-2 text-xs font-extrabold text-[#1A2238] hover:border-[#0284C7] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>

            <div className="inline-flex items-center rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-0.5">
              <button
                type="button"
                onClick={handleStepBack}
                disabled={visibleCount <= 0}
                aria-label="Previous stroke"
                className="p-1.5 rounded-xl text-[#475569] hover:bg-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleStepForward}
                disabled={visibleCount >= totalSteps}
                aria-label="Next stroke"
                className="p-1.5 rounded-xl text-[#475569] hover:bg-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] mb-1">
              Active Stroke Rule
            </p>
            <p className="text-sm font-bold text-[#1A2238] leading-snug">
              {visibleCount > 0
                ? kanji.strokeSteps[activeStepIndex] ?? kanji.strokeSteps[0]
                : 'Press Play Order or Step Forward to watch stroke #1.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
