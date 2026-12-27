import React from 'react';
import { GraduationCap } from 'lucide-react';
import type { KanjiLevel, KanjiQuizQuestion } from '../../utils/kanjiEngine';

interface KanjiAssessmentPanelProps {
  activeLevel: KanjiLevel;
  levelTotalCount: number;
  assessmentsPassed: Partial<Record<KanjiLevel, number>>;
  examActive: boolean;
  examSubmitted: boolean;
  examXpAwarded: number;
  examQuestions: KanjiQuizQuestion[];
  examIdx: number;
  examAnswers: Record<string, string>;
  onStart: () => void;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onChangeIdx: (nextIdx: number) => void;
  onSubmit: () => void;
  onExitToOverview: () => void;
}

export const KanjiAssessmentPanel: React.FC<KanjiAssessmentPanelProps> = ({
  activeLevel,
  levelTotalCount,
  assessmentsPassed,
  examActive,
  examSubmitted,
  examXpAwarded,
  examQuestions,
  examIdx,
  examAnswers,
  onStart,
  onSelectAnswer,
  onChangeIdx,
  onSubmit,
  onExitToOverview,
}) => {
  const currentQuestion = examQuestions[examIdx];

  return (
    <section className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 sm:p-6">
      {!examActive ? (
        <div className="max-w-2xl mx-auto text-center py-5 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#1A2238]">
            {activeLevel} Comprehensive Kanji Assessment
          </h2>
          <p className="text-sm font-semibold text-[#475569]">
            12 graded questions spanning meaning, On’yomi/Kun’yomi readings, vocabulary
            compounds, sentence completion, and stroke counts across all {levelTotalCount}{' '}
            {activeLevel} Kanji. Score 70% or higher to earn your {activeLevel} Kanji Checkpoint
            seal.
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {(['N5', 'N4', 'N3'] as KanjiLevel[]).map((lvl) => {
              const best = assessmentsPassed[lvl];
              const passed = typeof best === 'number' && best >= 70;
              return (
                <div
                  key={lvl}
                  className={`rounded-2xl border-2 px-4 py-2.5 text-xs font-extrabold ${
                    passed
                      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                      : 'bg-[#FAF4E8] border-[#E7DCCD] text-[#64748B]'
                  }`}
                >
                  {lvl} Best: {typeof best === 'number' ? `${best}%` : 'Not attempted'}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#1A2238] px-6 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#0F172A] cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            Begin {activeLevel} Assessment (12 Questions)
          </button>
        </div>
      ) : examSubmitted ? (
        (() => {
          const correct = examQuestions.filter(
            (q) => examAnswers[q.id] === q.correctOptionId
          ).length;
          const percent = Math.round(
            (correct / Math.max(1, examQuestions.length)) * 100
          );
          const passed = percent >= 70;
          return (
            <div className="space-y-5">
              <div
                className={`rounded-3xl border-2 p-5 text-center space-y-2 ${
                  passed
                    ? 'bg-[#ECFDF5] border-[#86EFAC]'
                    : 'bg-[#FFF7ED] border-[#FDBA74]'
                }`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                  {activeLevel} Kanji Assessment Result
                </p>
                <h3 className="text-3xl font-extrabold text-[#1A2238]">
                  {correct} / {examQuestions.length} ({percent}%)
                </h3>
                <p
                  className={`text-sm font-extrabold ${
                    passed ? 'text-[#15803D]' : 'text-[#C2410C]'
                  }`}
                >
                  {passed
                    ? examXpAwarded > 0
                      ? `Passed! ${activeLevel} Kanji Checkpoint Seal Earned (+${examXpAwarded} XP)`
                      : `Passed! ${activeLevel} Kanji Checkpoint best score updated (completion XP already earned)`
                    : examXpAwarded > 0
                      ? `Keep practicing weak Kanji and retry for 70%+ (+${examXpAwarded} XP)`
                      : 'Keep practicing weak Kanji and retry for 70%+ (completion XP already earned)'}
                </p>
                <div className="pt-2 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={onStart}
                    className="rounded-xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Retake Assessment
                  </button>
                  <button
                    type="button"
                    onClick={onExitToOverview}
                    className="rounded-xl bg-white border border-[#E7DCCD] px-4 py-2 text-xs font-extrabold text-[#1A2238] cursor-pointer"
                  >
                    Overview
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {examQuestions.map((q, idx) => {
                  const picked = examAnswers[q.id];
                  const ok = picked === q.correctOptionId;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-3.5 text-sm ${
                        ok
                          ? 'bg-[#ECFDF5]/60 border-[#BBF7D0]'
                          : 'bg-[#FEF2F2]/70 border-[#FECACA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-extrabold text-[#1A2238]">
                          #{idx + 1} · {q.kanjiChar} ({q.badge})
                        </span>
                        <span
                          className={`text-xs font-extrabold ${
                            ok ? 'text-[#15803D]' : 'text-[#DC2626]'
                          }`}
                        >
                          {ok ? 'Correct' : 'Missed'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#475569]">
                        {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()
      ) : currentQuestion ? (
        (() => {
          const picked = examAnswers[currentQuestion.id];
          const answeredCount = Object.keys(examAnswers).length;
          return (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-xl bg-[#EEF2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
                  {activeLevel} Exam · Question {examIdx + 1} / {examQuestions.length}
                </span>
                <span className="text-xs font-bold text-[#64748B]">
                  Answered {answeredCount} / {examQuestions.length}
                </span>
              </div>

              <div className="rounded-3xl bg-[#FAF4E8] border border-[#E7DCCD] p-5 text-center space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                  {currentQuestion.badge}
                </p>
                <p className="text-sm font-bold text-[#475569]">{currentQuestion.prompt}</p>
                <p className="font-jp text-4xl font-bold text-[#1A2238]">
                  {currentQuestion.japaneseCue}
                </p>
                {currentQuestion.subCue && (
                  <p className="text-xs font-semibold text-[#64748B]">
                    {currentQuestion.subCue}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = picked === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectAnswer(currentQuestion.id, opt.id)}
                      className={`rounded-2xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0C4A6E]'
                          : 'bg-white border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]'
                      }`}
                    >
                      <div className="font-jp text-lg font-extrabold">{opt.label}</div>
                      {opt.sublabel && (
                        <div className="text-xs font-semibold opacity-80">
                          {opt.sublabel}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={examIdx === 0}
                  onClick={() => onChangeIdx(Math.max(0, examIdx - 1))}
                  className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-2 text-xs font-extrabold text-[#475569] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>

                {examIdx + 1 < examQuestions.length ? (
                  <button
                    type="button"
                    onClick={() => onChangeIdx(examIdx + 1)}
                    className="rounded-xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={answeredCount < examQuestions.length}
                    onClick={onSubmit}
                    className="rounded-xl bg-[#16A34A] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#15803D] disabled:opacity-45 cursor-pointer"
                  >
                    Submit {activeLevel} Assessment
                  </button>
                )}
              </div>
            </div>
          );
        })()
      ) : null}
    </section>
  );
};
