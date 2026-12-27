import React from 'react';
import { Clock, Flame, Play, RefreshCw, Timer } from 'lucide-react';
import type { KanjiLevel, KanjiQuizQuestion } from '../../utils/kanjiEngine';

interface KanjiTimedSprintPanelProps {
  activeLevel: KanjiLevel;
  timedRunning: boolean;
  timedFinished: boolean;
  timedSecondsLeft: number;
  timedQuestions: KanjiQuizQuestion[];
  timedIdx: number;
  timedCorrect: number;
  timedAttempted: number;
  timedCombo: number;
  timedBestCombo: number;
  timedFlash: 'correct' | 'wrong' | null;
  onStart: () => void;
  onAnswer: (optionId: string) => void;
}

export const KanjiTimedSprintPanel: React.FC<KanjiTimedSprintPanelProps> = ({
  activeLevel,
  timedRunning,
  timedFinished,
  timedSecondsLeft,
  timedQuestions,
  timedIdx,
  timedCorrect,
  timedAttempted,
  timedCombo,
  timedBestCombo,
  timedFlash,
  onStart,
  onAnswer,
}) => {
  const currentQuestion = timedQuestions[timedIdx];

  return (
    <section className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 sm:p-6">
      {!timedRunning && !timedFinished ? (
        <div className="max-w-xl mx-auto text-center py-6 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
            <Timer className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#1A2238]">
            {activeLevel} 60-Second Kanji Sprint
          </h2>
          <p className="text-sm font-semibold text-[#475569]">
            Answer as many mixed recognition, reading, compound, and stroke questions as you
            can before the timer hits zero. Build streaks to boost XP and sharpen rapid recall.
          </p>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#E5484D] px-6 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#B91C1C] active:translate-y-0.5 cursor-pointer"
          >
            <Play className="w-4 h-4" /> Start 60s Sprint
          </button>
        </div>
      ) : timedFinished ? (
        <div className="max-w-xl mx-auto text-center py-6 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
            <Flame className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#1A2238]">
            Sprint Finished!
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3">
              <p className="text-xs font-bold text-[#64748B]">Correct</p>
              <p className="text-2xl font-extrabold text-[#16A34A]">{timedCorrect}</p>
            </div>
            <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3">
              <p className="text-xs font-bold text-[#64748B]">Accuracy</p>
              <p className="text-2xl font-extrabold text-[#0284C7]">
                {timedAttempted > 0
                  ? Math.round((timedCorrect / timedAttempted) * 100)
                  : 0}
                %
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3">
              <p className="text-xs font-bold text-[#64748B]">Best Combo</p>
              <p className="text-2xl font-extrabold text-[#D97706]">
                {timedBestCombo}x
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#E5484D] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#B91C1C] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Play Again
          </button>
        </div>
      ) : currentQuestion ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FEF2F2] border-2 border-[#FECACA] px-4 py-2">
              <Clock className="w-4 h-4 text-[#DC2626]" />
              <span className="text-lg font-extrabold text-[#DC2626] tabular-nums">
                {timedSecondsLeft}s
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="rounded-xl bg-[#ECFDF5] text-[#15803D] px-3 py-1.5">
                Score: {timedCorrect}/{timedAttempted}
              </span>
              <span className="rounded-xl bg-[#FEF3C7] text-[#B45309] px-3 py-1.5">
                Combo: {timedCombo}x
              </span>
              {timedFlash && (
                <span
                  className={`rounded-xl px-2.5 py-1.5 ${
                    timedFlash === 'correct'
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#DC2626] text-white'
                  }`}
                >
                  {timedFlash === 'correct' ? '+8 XP' : 'Miss'}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-[#FAF4E8] border border-[#E7DCCD] p-5 text-center space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7]">
              {currentQuestion.badge}
            </span>
            <p className="text-sm font-bold text-[#475569]">{currentQuestion.prompt}</p>
            <p className="font-jp text-5xl font-bold text-[#1A2238]">
              {currentQuestion.japaneseCue}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onAnswer(opt.id)}
                className="rounded-2xl bg-white border-2 border-[#E7DCCD] hover:border-[#E5484D] hover:bg-[#FFFDF8] px-4 py-3.5 text-left transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="font-jp text-lg font-extrabold text-[#1A2238]">
                  {opt.label}
                </div>
                {opt.sublabel && (
                  <div className="text-xs font-semibold text-[#64748B]">
                    {opt.sublabel}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};
