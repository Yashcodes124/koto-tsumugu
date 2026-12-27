import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  JlptExamLevel,
  JlptExamSectionKind,
  JlptMockExam,
  JlptMockRecord,
} from '../../types/curriculum';
import { JLPT_MOCK_EXAMS } from '../../data/jlpt/mockExams';
import { speakJapanese, stopJapaneseSpeech } from '../../utils/audio';
import { orderOptionsDeterministically } from '../../utils/optionOrder';
import { SupplementaryResourcesBar } from '../library/SupplementaryResourcesBar';

interface JlptExamCenterProps {
  mockHistory: Partial<Record<JlptExamLevel, JlptMockRecord>>;
  onCompleteMock: (record: JlptMockRecord, xpDelta: number) => void;
}

const SECTION_LABELS: Record<JlptExamSectionKind, string> = {
  vocabulary: 'Vocabulary',
  kanji_reading: 'Kanji Reading',
  grammar: 'Grammar Selection',
  sentence_ordering: '★ Sentence Ordering',
  reading: 'Reading Passage',
  listening: 'Listening Comprehension',
};

export const JlptExamCenter: React.FC<JlptExamCenterProps> = ({
  mockHistory,
  onCompleteMock,
}) => {
  const [activeExam, setActiveExam] = useState<JlptMockExam | null>(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const finalizedRef = useRef(false);
  const answersRef = useRef<Record<string, string>>({});

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
    };
  }, []);

  const startExam = (exam: JlptMockExam) => {
    stopJapaneseSpeech();
    finalizedRef.current = false;
    answersRef.current = {};
    setActiveExam(exam);
    setQuestionIdx(0);
    setAnswers({});
    setSecondsLeft(exam.timeLimitMinutes * 60);
    setFinished(false);
  };

  const finalizeExam = (exam: JlptMockExam, currentAnswers: Record<string, string>) => {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    const sectionScores: Record<string, { correct: number; total: number }> = {};
    let totalCorrect = 0;

    for (const q of exam.questions) {
      if (!sectionScores[q.section]) {
        sectionScores[q.section] = { correct: 0, total: 0 };
      }
      sectionScores[q.section].total += 1;
      if (currentAnswers[q.id] === q.correctOptionId) {
        totalCorrect += 1;
        sectionScores[q.section].correct += 1;
      }
    }

    const totalQuestions = exam.questions.length;
    const percent = Math.round((totalCorrect / Math.max(1, totalQuestions)) * 100);
    const passed = percent >= exam.passingPercent;

    const record: JlptMockRecord = {
      level: exam.level,
      bestScore: totalCorrect,
      totalQuestions,
      bestPercent: percent,
      attempts: 1,
      passed,
      lastTakenAt: new Date().toISOString(),
      sectionScores,
    };

    stopJapaneseSpeech();
    setFinished(true);
    onCompleteMock(record, passed ? 90 : 45);
  };

  // Countdown timer
  useEffect(() => {
    if (!activeExam || finished) return;
    if (secondsLeft <= 0) {
      finalizeExam(activeExam, answersRef.current);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, finished, secondsLeft]);

  const formattedClock = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  if (!activeExam) {
    return (
      <section className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
              Dedicated Examination Mode · 日本語能力試験 模擬センター
            </p>
            <h2 className="text-xl font-extrabold text-[#1A2238] mt-0.5">
              JLPT Mock Examination Center (N5 · N4 · N3)
            </h2>
            <p className="text-sm font-medium text-[#64748B] mt-1">
              KOTO practice mock assessments (not full-length official JLPT exams). Take timed 18-question checks spanning all 6 JLPT skill areas with diagnostic breakdowns.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {JLPT_MOCK_EXAMS.map((exam) => {
            const history = mockHistory[exam.level];
            const badgeClass =
              exam.level === 'N5'
                ? 'bg-[#DB2777]'
                : exam.level === 'N4'
                  ? 'bg-[#D97706]'
                  : 'bg-[#2563EB]';
            return (
              <div
                key={exam.id}
                className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-xl px-3 py-1 text-xs font-extrabold text-white ${badgeClass}`}
                    >
                      JLPT {exam.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {exam.timeLimitMinutes} min · {exam.questions.length} Q · 6 sections
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#1A2238]">{exam.title}</h3>
                    <p className="font-jp text-xs font-bold text-[#64748B] mt-0.5">
                      {exam.japaneseTitle}
                    </p>
                  </div>

                  <p className="text-xs font-medium text-[#475569] leading-relaxed">
                    {exam.description}
                  </p>

                  {history ? (
                    <div
                      className={`rounded-2xl border px-3 py-2 text-xs font-extrabold flex items-center justify-between ${
                        history.passed
                          ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                          : 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]'
                      }`}
                    >
                      <span>
                        Best: {history.bestScore}/{history.totalQuestions} ({history.bestPercent}%)
                      </span>
                      <span>{history.passed ? 'Passed ✓' : `${history.attempts} attempt(s)`}</span>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-2 text-xs font-semibold text-[#64748B]">
                      Pass target: {exam.passingPercent}% across all 6 JLPT sections
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1A2238] hover:bg-[#273352] text-white px-4 py-2.5 text-sm font-extrabold transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  {history ? `Retake JLPT ${exam.level} Mock` : `Start JLPT ${exam.level} Mock`}
                </button>
              </div>
            );
          })}
        </div>

        <SupplementaryResourcesBar
          domain="jlpt"
          heading="Optional official JLPT & study resources"
          compact
        />
      </section>
    );
  }

  // FINISHED DIAGNOSTIC REPORT
  if (finished) {
    const total = activeExam.questions.length;
    const correctCount = activeExam.questions.filter(
      (q) => answers[q.id] === q.correctOptionId
    ).length;
    const percent = Math.round((correctCount / total) * 100);
    const passed = percent >= activeExam.passingPercent;

    return (
      <section className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F1ECE2]">
          <div className="flex items-center gap-3.5" role="status" aria-live="polite">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                passed ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#FEF3C7] text-[#D97706]'
              }`}
            >
              <Award className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                {activeExam.title} · Diagnostic Score Report
              </p>
              <h3 className="text-2xl font-extrabold text-[#1A2238]">
                {correctCount} / {total} ({percent}%) — {passed ? 'Passing Score!' : 'Keep Training'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startExam(activeExam)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF4E8] border-2 border-[#E7DCCD] px-3.5 py-2 text-xs font-extrabold text-[#1A2238] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Retake
            </button>
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="rounded-xl bg-[#1A2238] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
            >
              All JLPT Levels
            </button>
          </div>
        </div>

        {/* Section-by-section breakdown */}
        <div className="space-y-3">
          {activeExam.questions.map((q, idx) => {
            const pickedId = answers[q.id];
            const isCorrect = pickedId === q.correctOptionId;
            const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
            return (
              <div
                key={q.id}
                className={`rounded-2xl border-2 p-4 space-y-1.5 ${
                  isCorrect
                    ? 'bg-[#F0FDF4] border-[#86EFAC]'
                    : 'bg-[#FFF1F2] border-[#FDA4AF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                    Q{idx + 1} · {SECTION_LABELS[q.section]}
                  </span>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#BE123C]">
                      <XCircle className="w-4 h-4" aria-hidden="true" /> Review Needed
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#1A2238]">{q.prompt}</p>
                <p className="text-xs font-extrabold text-[#15803D]">
                  Answer: {correctOpt?.label}
                </p>
                <p className="text-xs font-medium text-[#475569]">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // ACTIVE TIMED EXAM VIEW
  const q = activeExam.questions[questionIdx];
  const displayedOptions = orderOptionsDeterministically(
    q.options,
    `${activeExam.id}:${q.id}`
  );
  const selected = answers[q.id];
  const isLast = questionIdx === activeExam.questions.length - 1;

  return (
    <section className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F1ECE2]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
            <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            {activeExam.title} · Question {questionIdx + 1} of {activeExam.questions.length}
          </span>
          <h3 className="text-lg font-extrabold text-[#1A2238] mt-0.5">
            {SECTION_LABELS[q.section]}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold border ${
              secondsLeft <= 60
                ? 'bg-[#FFE4E6] border-[#FDA4AF] text-[#BE123C]'
                : 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {formattedClock}
          </span>
          <button
            type="button"
            onClick={() => setActiveExam(null)}
            className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#475569] cursor-pointer"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="space-y-4">
        {q.passage && (
          <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-4 font-jp text-base leading-relaxed text-[#1A2238]">
            {q.passage}
          </div>
        )}

        <p className="text-base font-extrabold text-[#1A2238]">{q.prompt}</p>

        {q.japaneseCue && (
          <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-3 font-jp text-lg font-bold text-[#1A2238]">
            {q.japaneseCue}
          </div>
        )}

        {q.audioText && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakJapanese(q.audioText!, { slow: false })}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0284C7] text-white px-4 py-2.5 text-sm font-extrabold shadow-[0_3px_0_#0369A1] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Play Listening Clip (Normal)
            </button>
            <button
              type="button"
              onClick={() => speakJapanese(q.audioText!, { slow: true })}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] px-4 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Slow Replay
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedOptions.map((opt) => {
            const isPicked = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isPicked}
                onClick={() =>
                  setAnswers((prev) => ({
                    ...prev,
                    [q.id]: opt.id,
                  }))
                }
                className={`text-left rounded-2xl border-2 px-4 py-3.5 text-sm font-extrabold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  isPicked
                    ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0C4A6E]'
                    : 'bg-[#FFFDF8] border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]/60'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex items-center justify-between pt-3 border-t border-[#F1ECE2]">
        <button
          type="button"
          disabled={questionIdx === 0}
          onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
          className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-2 text-xs font-extrabold text-[#475569] disabled:opacity-40 cursor-pointer"
        >
          ← Previous
        </button>

        {isLast ? (
          <button
            type="button"
            disabled={!selected}
            onClick={() => finalizeExam(activeExam, answers)}
            className="rounded-2xl bg-[#16A34A] text-white px-5 py-2.5 text-sm font-extrabold shadow-[0_4px_0_#15803D] disabled:opacity-40 cursor-pointer"
          >
            Submit JLPT {activeExam.level} Exam
          </button>
        ) : (
          <button
            type="button"
            disabled={!selected}
            onClick={() => setQuestionIdx((i) => i + 1)}
            className="rounded-2xl bg-[#E5484D] text-white px-5 py-2.5 text-sm font-extrabold shadow-[0_4px_0_#B91C1C] disabled:opacity-40 cursor-pointer"
          >
            Next Question →
          </button>
        )}
      </div>
    </section>
  );
};
