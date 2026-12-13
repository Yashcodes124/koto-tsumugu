import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { speakJapanese } from '../../utils/audio';

interface StrokePoint {
  x: number;
  y: number;
}

interface StrokeTracingPadProps {
  character: string;
  readingLabel: string;
  meaningLabel: string;
  strokeCount: number;
  strokeSteps: string[];
  audioText?: string;
  onCompletePractice?: () => void;
}

export const StrokeTracingPad: React.FC<StrokeTracingPadProps> = ({
  character,
  readingLabel,
  meaningLabel,
  strokeCount,
  strokeSteps,
  audioText,
  onCompletePractice,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<StrokePoint[][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [loggedCharacter, setLoggedCharacter] = useState<string | null>(null);

  // Reset pad when character changes
  useEffect(() => {
    setStrokes([]);
    setIsDrawing(false);
    setLoggedCharacter(null);
  }, [character]);

  // Redraw strokes onto crisp 260x260 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw subtle Japanese square writing grid (genkōyōshi crosshair)
    ctx.save();
    ctx.strokeStyle = '#E7DCCD';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.restore();

    // Draw learner ink strokes
    ctx.save();
    ctx.strokeStyle = '#1A2238';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const path of strokes) {
      if (path.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }, [strokes]);

  const getRelativePoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getRelativePoint(e);
    setIsDrawing(true);
    setStrokes((prev) => [...prev, [pt]]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pt = getRelativePoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return [[pt]];
      const copy = [...prev];
      copy[copy.length - 1] = [...copy[copy.length - 1], pt];
      return copy;
    });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
  };

  const handleLogPractice = () => {
    setLoggedCharacter(character);
    onCompletePractice?.();
  };

  const drawnCount = strokes.length;
  const activeStepIdx = Math.min(drawnCount, Math.max(0, strokeSteps.length - 1));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Canvas column */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full max-w-[280px] rounded-3xl bg-[#FFFDF8] border-2 border-[#D9C7AE] p-3 shadow-sm">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
              Tracing Canvas
            </span>
            <span className="text-xs font-extrabold text-[#0284C7]">
              {drawnCount} / {strokeCount} strokes
            </span>
          </div>

          <div className="relative w-full aspect-square rounded-2xl bg-white border-2 border-[#E7DCCD] overflow-hidden select-none touch-none">
            {showGuide && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 flex items-center justify-center font-jp font-bold leading-none text-[#94A3B8]/30 select-none ${
                  character.length > 1 ? 'text-[108px]' : 'text-[170px]'
                }`}
              >
                {character}
              </div>
            )}
            <canvas
              ref={canvasRef}
              width={260}
              height={260}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              aria-label={`Tracing canvas for ${character}`}
              className="relative z-10 w-full h-full cursor-crosshair"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-2.5 py-1.5 text-xs font-extrabold text-[#475569] hover:border-[#0284C7] cursor-pointer"
            >
              {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showGuide ? 'Hide Guide' : 'Show Guide'}
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-2.5 py-1.5 text-xs font-extrabold text-[#475569] disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={strokes.length === 0}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-2.5 py-1.5 text-xs font-extrabold text-[#E5484D] disabled:opacity-40 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogPractice}
          disabled={drawnCount === 0 || loggedCharacter === character}
          className={`mt-3 w-full max-w-[280px] inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
            loggedCharacter === character
              ? 'bg-[#DCFCE7] border-2 border-[#86EFAC] text-[#15803D]'
              : drawnCount > 0
                ? 'bg-[#16A34A] text-white shadow-[0_4px_0_#15803D] active:translate-y-0.5'
                : 'bg-[#F1ECE2] text-[#94A3B8] cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {loggedCharacter === character
            ? 'Writing Practice Logged!'
            : 'Complete Tracing Check (+10 XP)'}
        </button>
      </div>

      {/* Stroke-Order Guidance column */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF8] border border-[#E7DCCD] p-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF1F2] border-2 border-[#FECDD3] flex items-center justify-center font-jp text-3xl font-bold text-[#1A2238]">
              {character}
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#1A2238]">{readingLabel}</p>
              <p className="text-sm font-semibold text-[#64748B]">{meaningLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-[#FEF3C7] border border-[#FDE68A] px-3 py-1 text-xs font-extrabold text-[#B45309]">
              {strokeCount} {strokeCount === 1 ? 'stroke' : 'strokes'}
            </span>
            {audioText && (
              <button
                type="button"
                onClick={() => speakJapanese(audioText)}
                aria-label={`Play pronunciation for ${character}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] px-3 py-1.5 text-xs font-extrabold text-[#0369A1] hover:bg-[#BAE6FD]/60 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Listen
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-4">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309] mb-3">
            Standard Stroke Order Guide
          </h4>
          <ol className="space-y-2">
            {strokeSteps.map((step, idx) => {
              const isNext = idx === activeStepIdx && drawnCount < strokeSteps.length;
              const isDone = idx < drawnCount;
              return (
                <li
                  key={idx}
                  className={`flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isNext
                      ? 'bg-white border-2 border-[#0284C7] text-[#1A2238] font-bold shadow-xs'
                      : isDone
                        ? 'bg-[#DCFCE7]/60 border border-[#86EFAC] text-[#166534] font-semibold'
                        : 'bg-white/70 border border-[#E7DCCD] text-[#475569] font-medium'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      isDone
                        ? 'bg-[#16A34A] text-white'
                        : isNext
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-[#E7DCCD] text-[#475569]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};
