import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  PenTool,
  Play,
  RefreshCw,
  Sparkles,
  Target,
  Timer,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LearnerProgress } from '../../types/adventure';
import type { KanjiEntry } from '../../types/curriculum';
import { ALL_KANJI, getKanjiByTrack } from '../../data/kanji';
import { CompanionAvatar } from '../character/CompanionAvatar';
import {
  buildKanjiQuizQuestions,
  computeKanjiUnitStatuses,
  getDailyKanjiStatus,
  getLevelKanjiStats,
  getWeakKanjiList,
  type KanjiActivityMode,
  type KanjiLevel,
  type KanjiQuizQuestion,
} from '../../utils/kanjiEngine';
import { getFsrsDueKanjiCount } from '../../utils/progression';
import { speakJapanese } from '../../utils/audio';
import { KanjiStrokeAnimator } from '../kanji/KanjiStrokeAnimator';
import { StrokeTracingPad } from '../practice/StrokeTracingPad';

type CenterSubTab = 'path' | 'drills' | 'timed' | 'assessment';
type DrillMode = Exclude<KanjiActivityMode, 'timed_challenge' | 'level_assessment'>;

interface KanjiCenterViewProps {
  progress: LearnerProgress;
  onRecordKanjiAttempt: (
    kanjiId: string,
    isCorrect: boolean,
    options?: {
      traced?: boolean;
      xpDelta?: number;
      source?: 'study' | 'drill' | 'trace' | 'assessment';
    }
  ) => void;
  onSetDailyTarget: (target: number) => void;
  onRecordAssessment: (
    level: KanjiLevel,
    scorePercent: number,
    xpDelta?: number
  ) => number | void;
  onOpenKanjiReview?: () => void;
}

const DRILL_MODE_META: {
  id: DrillMode;
  label: string;
  japanese: string;
  desc: string;
}[] = [
  {
    id: 'char_recognition',
    label: 'Character Recognition',
    japanese: '字形',
    desc: 'Match English meanings and radical cues to the right Kanji.',
  },
  {
    id: 'meaning_recognition',
    label: 'Meaning Recognition',
    japanese: '意味',
    desc: 'Identify core meanings from Kanji characters.',
  },
  {
    id: 'reading_recognition',
    label: 'Reading Recognition',
    japanese: '読み',
    desc: 'Select standard On’yomi / Kun’yomi reading pairs.',
  },
  {
    id: 'onyomi_kunyomi',
    label: 'On’yomi vs Kun’yomi',
    japanese: '音訓',
    desc: 'Distinguish Chinese-origin compound readings from native readings.',
  },
  {
    id: 'compound_matching',
    label: 'Compound Matching',
    japanese: '熟語',
    desc: 'Decode real everyday multi-Kanji vocabulary compounds.',
  },
  {
    id: 'sentence_completion',
    label: 'Sentence Completion',
    japanese: '文脈',
    desc: 'Choose the right Kanji inside natural Japanese sentences.',
  },
  {
    id: 'stroke_practice',
    label: 'Stroke-Order Check',
    japanese: '筆順',
    desc: 'Verify stroke counts and standard opening stroke rules.',
  },
];

const LEVEL_META: Record<
  KanjiLevel,
  { badge: string; jp: string; subtitle: string; accentBg: string }
> = {
  N5: {
    badge: 'JLPT N5',
    jp: '初級・基礎漢字',
    subtitle: 'Nature, numbers, time, daily verbs & directions',
    accentBg: 'from-[#FFF1F2] via-[#FFFDF8] to-[#FEF3C7]',
  },
  N4: {
    badge: 'JLPT N4',
    jp: '初中級・生活漢字',
    subtitle: 'Travel, study, thoughts, town life & communication',
    accentBg: 'from-[#E0F2FE] via-[#FFFDF8] to-[#ECFDF5]',
  },
  N3: {
    badge: 'JLPT N3',
    jp: '中級・社会漢字',
    subtitle: 'Environment, decisions, society, media & perception',
    accentBg: 'from-[#EEF2FF] via-[#FFFDF8] to-[#FEF3C7]',
  },
};

export const KanjiCenterView: React.FC<KanjiCenterViewProps> = ({
  progress,
  onRecordKanjiAttempt,
  onSetDailyTarget,
  onRecordAssessment,
  onOpenKanjiReview,
}) => {
  const [activeLevel, setActiveLevel] = useState<KanjiLevel>('N5');
  const [subTab, setSubTab] = useState<CenterSubTab>('path');
  const [selectedKanjiId, setSelectedKanjiId] = useState<string | null>(null);
  const [lessonTab, setLessonTab] = useState<'overview' | 'trace'>('overview');
  const [showMethodology, setShowMethodology] = useState(false);

  // Drill state
  const [drillMode, setDrillMode] = useState<DrillMode>('meaning_recognition');
  const [weakOnly, setWeakOnly] = useState(false);
  const [drillQuestions, setDrillQuestions] = useState<KanjiQuizQuestion[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillChoice, setDrillChoice] = useState<string | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [drillDone, setDrillDone] = useState(false);

  // Timed challenge state (60s sprint)
  const [timedRunning, setTimedRunning] = useState(false);
  const [timedFinished, setTimedFinished] = useState(false);
  const [timedSecondsLeft, setTimedSecondsLeft] = useState(60);
  const [timedQuestions, setTimedQuestions] = useState<KanjiQuizQuestion[]>([]);
  const [timedIdx, setTimedIdx] = useState(0);
  const [timedCorrect, setTimedCorrect] = useState(0);
  const [timedAttempted, setTimedAttempted] = useState(0);
  const [timedCombo, setTimedCombo] = useState(0);
  const [timedBestCombo, setTimedBestCombo] = useState(0);
  const [timedFlash, setTimedFlash] = useState<'correct' | 'wrong' | null>(null);

  // Level assessment state (12 questions)
  const [examActive, setExamActive] = useState(false);
  const [examQuestions, setExamQuestions] = useState<KanjiQuizQuestion[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examXpAwarded, setExamXpAwarded] = useState<number>(0);

  const kanjiProgress = progress.skillMastery?.kanjiProgress ?? {};
  const assessmentsPassed = progress.skillMastery?.kanjiAssessmentsPassed ?? {};

  const units = useMemo(
    () => computeKanjiUnitStatuses(activeLevel, kanjiProgress),
    [activeLevel, kanjiProgress]
  );

  const levelStats = useMemo(
    () => getLevelKanjiStats(activeLevel, kanjiProgress),
    [activeLevel, kanjiProgress]
  );

  const allWeakKanji = useMemo(
    () => getWeakKanjiList(kanjiProgress),
    [kanjiProgress]
  );

  const levelWeakKanji = useMemo(
    () => getWeakKanjiList(kanjiProgress, activeLevel),
    [kanjiProgress, activeLevel]
  );

  const dueKanjiCount = useMemo(
    () => getFsrsDueKanjiCount(progress),
    [progress.reviewEntries, progress.completedLessons]
  );

  const studiedKanjiIdSet = useMemo(
    () => new Set(progress.skillMastery?.kanjiStudiedIds ?? []),
    [progress.skillMastery?.kanjiStudiedIds]
  );

  const dailyStatus = useMemo(() => getDailyKanjiStatus(progress), [progress]);

  const selectedKanji: KanjiEntry | null = useMemo(
    () => ALL_KANJI.find((k) => k.id === selectedKanjiId) ?? null,
    [selectedKanjiId]
  );

  // Build fresh drill deck when switching mode / level / weak filter
  const startDrillSession = (
    nextMode: DrillMode = drillMode,
    useWeakOnly: boolean = weakOnly
  ) => {
    const basePool = useWeakOnly
      ? levelWeakKanji.length > 0
        ? levelWeakKanji
        : allWeakKanji
      : getKanjiByTrack(activeLevel);

    const pool = basePool.length > 0 ? basePool : getKanjiByTrack(activeLevel);
    const count = Math.min(8, Math.max(4, pool.length));
    setDrillQuestions(buildKanjiQuizQuestions(nextMode, pool, count, Date.now()));
    setDrillIdx(0);
    setDrillChoice(null);
    setDrillScore(0);
    setDrillDone(false);
  };

  useEffect(() => {
    if (subTab === 'drills' && drillQuestions.length === 0) {
      startDrillSession(drillMode, weakOnly);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, activeLevel]);

  // Timed sprint countdown
  useEffect(() => {
    if (!timedRunning) return;
    if (timedSecondsLeft <= 0) {
      setTimedRunning(false);
      setTimedFinished(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setTimedSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [timedRunning, timedSecondsLeft]);

  const handleStartTimedSprint = () => {
    const pool = getKanjiByTrack(activeLevel);
    setTimedQuestions(buildKanjiQuizQuestions('timed_challenge', pool, 30, Date.now()));
    setTimedIdx(0);
    setTimedCorrect(0);
    setTimedAttempted(0);
    setTimedCombo(0);
    setTimedBestCombo(0);
    setTimedSecondsLeft(60);
    setTimedFinished(false);
    setTimedFlash(null);
    setTimedRunning(true);
  };

  const handleTimedAnswer = (optionId: string) => {
    if (!timedRunning) return;
    const current = timedQuestions[timedIdx];
    if (!current) return;
    const isCorrect = optionId === current.correctOptionId;
    setTimedAttempted((a) => a + 1);
    if (isCorrect) {
      setTimedCorrect((c) => c + 1);
      setTimedCombo((prev) => {
        const nextCombo = prev + 1;
        setTimedBestCombo((best) => Math.max(best, nextCombo));
        return nextCombo;
      });
      setTimedFlash('correct');
    } else {
      setTimedCombo(0);
      setTimedFlash('wrong');
    }

    onRecordKanjiAttempt(current.kanjiId, isCorrect, {
      xpDelta: isCorrect ? 8 : 2,
    });

    if (timedIdx + 1 >= timedQuestions.length) {
      setTimedRunning(false);
      setTimedFinished(true);
    } else {
      setTimedIdx((i) => i + 1);
    }
  };

  const handleStartAssessment = () => {
    const pool = getKanjiByTrack(activeLevel);
    setExamQuestions(buildKanjiQuizQuestions('level_assessment', pool, 12, Date.now()));
    setExamIdx(0);
    setExamAnswers({});
    setExamSubmitted(false);
    setExamXpAwarded(0);
    setExamActive(true);
  };

  const handleSubmitAssessment = () => {
    let correct = 0;
    for (const q of examQuestions) {
      const picked = examAnswers[q.id];
      const isRight = picked === q.correctOptionId;
      if (isRight) correct += 1;
      onRecordKanjiAttempt(q.kanjiId, isRight, { xpDelta: 0 });
    }
    const percent =
      examQuestions.length > 0
        ? Math.round((correct / examQuestions.length) * 100)
        : 0;
    const xpReward = percent >= 70 ? 60 : 25;
    const awarded = onRecordAssessment(activeLevel, percent, xpReward);
    setExamXpAwarded(typeof awarded === 'number' ? awarded : 0);
    setExamSubmitted(true);
  };

  const handleSelectDrillOption = (optionId: string) => {
    if (drillChoice !== null) return;
    const current = drillQuestions[drillIdx];
    if (!current) return;
    const isCorrect = optionId === current.correctOptionId;
    setDrillChoice(optionId);
    if (isCorrect) setDrillScore((s) => s + 1);
    onRecordKanjiAttempt(current.kanjiId, isCorrect, {
      xpDelta: isCorrect ? 10 : 3,
    });
  };

  const handleNextDrill = () => {
    if (drillIdx + 1 >= drillQuestions.length) {
      setDrillDone(true);
    } else {
      setDrillIdx((i) => i + 1);
      setDrillChoice(null);
    }
  };

  const handleOpenWeakRevision = () => {
    setSelectedKanjiId(null);
    setWeakOnly(true);
    setSubTab('drills');
    startDrillSession('meaning_recognition', true);
  };

  const handleLevelChange = (level: KanjiLevel) => {
    setActiveLevel(level);
    setSelectedKanjiId(null);
    setDrillQuestions([]);
    setTimedRunning(false);
    setTimedFinished(false);
    setExamActive(false);
    setExamSubmitted(false);
  };

  // Sibling navigation inside a unit lesson
  const currentUnitKanji = useMemo(() => {
    if (!selectedKanji) return [];
    return getKanjiByTrack(selectedKanji.track).filter(
      (k) => k.unitNumber === selectedKanji.unitNumber
    );
  }, [selectedKanji]);

  const currentUnitPos = selectedKanji
    ? currentUnitKanji.findIndex((k) => k.id === selectedKanji.id)
    : -1;

  return (
    <div className="space-y-6 pb-8">
      {/* Top Hero Banner — Daylight Adventure Kanji Dojo */}
      <section
        className={`relative overflow-hidden rounded-[28px] border-2 border-[#E7DCCD] bg-gradient-to-br ${LEVEL_META[activeLevel].accentBg} p-5 sm:p-6 shadow-sm`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <CompanionAvatar
              characterId="ren"
              mood="explaining"
              size="lg"
              className="shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#1A2238] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  <Sparkles className="w-3 h-3 text-[#FCD34D]" />
                  Kanji Learning Center
                </span>
                <span className="font-jp text-xs font-bold text-[#B45309]">
                  漢字道場 · {ALL_KANJI.length} Verified Kanji (N5 → N3)
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A2238] tracking-tight">
                {LEVEL_META[activeLevel].badge} Kanji Path
              </h1>
              <p className="text-sm font-semibold text-[#475569] mt-0.5">
                {LEVEL_META[activeLevel].subtitle} · {levelStats.studied}/{levelStats.total} studied ·{' '}
                {levelStats.mastered} mastered
              </p>
            </div>
          </div>

          {/* Daily Kanji Target Card */}
          <div className="rounded-2xl bg-white/90 border-2 border-[#E7DCCD] p-3.5 sm:min-w-[260px] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1A2238]">
                <Target className="w-4 h-4 text-[#E5484D]" />
                Daily Kanji Target
              </span>
              <div className="flex items-center gap-1">
                {[3, 5, 10].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onSetDailyTarget(val)}
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                      dailyStatus.target === val
                        ? 'bg-[#E5484D] text-white'
                        : 'bg-[#FAF4E8] text-[#64748B] hover:text-[#1A2238]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-baseline justify-between text-xs font-bold text-[#475569] mb-1.5">
              <span>
                {dailyStatus.studiedTodayCount} / {dailyStatus.target} Kanji today
              </span>
              <span className={dailyStatus.completed ? 'text-[#16A34A]' : 'text-[#0284C7]'}>
                {dailyStatus.completed ? 'Goal Reached!' : `${dailyStatus.percent}%`}
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#EFE7D8] overflow-hidden flex gap-0.5 p-0.5">
              {Array.from({ length: Math.max(1, Math.min(10, dailyStatus.target)) }).map(
                (_, idx) => {
                  const stepThreshold =
                    ((idx + 1) / Math.max(1, Math.min(10, dailyStatus.target))) * 100;
                  const filled = dailyStatus.percent >= stepThreshold - 0.1;
                  return (
                    <span
                      key={idx}
                      className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                        filled
                          ? dailyStatus.completed
                            ? 'bg-[#16A34A]'
                            : 'bg-[#0284C7]'
                          : 'bg-transparent'
                      }`}
                    />
                  );
                }
              )}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-bold text-[#64748B]">
              {onOpenKanjiReview ? (
                <button
                  type="button"
                  onClick={onOpenKanjiReview}
                  className="text-[#0284C7] hover:underline cursor-pointer text-left"
                >
                  FSRS due: {dueKanjiCount} Kanji · Review →
                </button>
              ) : (
                <span>FSRS due: {dueKanjiCount} Kanji</span>
              )}
              <button
                type="button"
                onClick={() => setShowMethodology((m) => !m)}
                className="text-[#0284C7] hover:underline cursor-pointer shrink-0"
              >
                {showMethodology ? 'Hide Sources' : 'JLPT Sources'}
              </button>
            </div>
          </div>
        </div>

        {/* Transparent JLPT Methodology Notice */}
        {showMethodology && (
          <div className="mt-4 rounded-2xl bg-white/95 border border-[#D9C7AE] p-3.5 text-xs text-[#475569] leading-relaxed">
            <strong className="text-[#1A2238]">Curriculum Source Transparency:</strong>{' '}
            The Japan Foundation / JEES does not publish official level-wise Kanji lists for the
            modern JLPT. KOTO’s {ALL_KANJI.length}-character N5–N3 curriculum aligns with the MEXT{' '}
            <em>Jōyō</em> / <em>Kyōiku Kanji</em> grade progression, historical JLPT level
            benchmarks, and verified KanjiVG stroke sequences.
          </div>
        )}

        {/* Level Switcher + Sub-View Tabs */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* N5 / N4 / N3 Level Selector */}
          <div className="inline-flex rounded-2xl bg-white/85 border-2 border-[#E7DCCD] p-1 gap-1 self-start">
            {(['N5', 'N4', 'N3'] as KanjiLevel[]).map((lvl) => {
              const st = getLevelKanjiStats(lvl, kanjiProgress);
              const passedScore = assessmentsPassed[lvl];
              const active = activeLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleLevelChange(lvl)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#1A2238] text-white shadow-xs'
                      : 'text-[#475569] hover:bg-[#FAF4E8]'
                  }`}
                >
                  <span>{lvl}</span>
                  <span
                    className={`text-[10px] font-bold ${
                      active ? 'text-[#FCD34D]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {st.studied}/{st.total}
                  </span>
                  {typeof passedScore === 'number' && passedScore >= 70 && (
                    <Award className="w-3.5 h-3.5 text-[#22C55E]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'path', label: 'Units & Lessons', icon: Layers },
                { id: 'drills', label: 'Skill Drills', icon: Compass },
                { id: 'timed', label: '60s Challenge', icon: Timer },
                { id: 'assessment', label: 'Level Exam', icon: GraduationCap },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const isActive = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSubTab(id);
                    if (id !== 'path') setSelectedKanjiId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer border-2 ${
                    isActive
                      ? 'bg-[#E5484D] border-[#E5484D] text-white shadow-[0_3px_0_#B91C1C]'
                      : 'bg-white/90 border-[#E7DCCD] text-[#475569] hover:border-[#0284C7]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Weak Kanji Revision Callout */}
      {allWeakKanji.length > 0 && subTab === 'path' && !selectedKanji && (
        <div className="rounded-2xl bg-[#FFF7ED] border-2 border-[#FDBA74] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#9A3412]">
                Weak Kanji Revision Queue ({allWeakKanji.length}{' '}
                {allWeakKanji.length === 1 ? 'character' : 'characters'})
              </p>
              <p className="text-xs font-semibold text-[#C2410C]">
                Focus characters:{' '}
                <span className="font-jp font-bold">
                  {allWeakKanji
                    .slice(0, 6)
                    .map((k) => k.character)
                    .join(' · ')}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenWeakRevision}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#9A3412] active:translate-y-0.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Revise Weak Kanji
          </button>
        </div>
      )}

      {/* SUB-TAB 1: UNITS & INDIVIDUAL KANJI LESSON STUDIO */}
      {subTab === 'path' && (
        <AnimatePresence mode="wait">
          {selectedKanji ? (
            <motion.section
              key={`lesson-${selectedKanji.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-5"
            >
              {/* Breadcrumb + Unit Stepper */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedKanjiId(null)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFFDF8] border-2 border-[#E7DCCD] px-3.5 py-2 text-xs font-extrabold text-[#1A2238] hover:border-[#0284C7] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to {activeLevel} Units
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#64748B]">
                    Unit {selectedKanji.unitNumber}: {selectedKanji.unitTitle}
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] p-1">
                    {currentUnitKanji.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedKanjiId(item.id)}
                        className={`w-8 h-8 rounded-lg font-jp text-sm font-bold transition-all cursor-pointer ${
                          item.id === selectedKanji.id
                            ? 'bg-[#E5484D] text-white shadow-xs'
                            : 'bg-white text-[#1A2238] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        {item.character}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Kanji Header Card */}
              <div className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#FFF1F2] to-[#FEF3C7] border-2 border-[#FDE68A] flex flex-col items-center justify-center shrink-0 shadow-xs">
                      <span className="font-jp text-6xl font-bold text-[#1A2238] leading-none">
                        {selectedKanji.character}
                      </span>
                      <span className="mt-1 text-[10px] font-extrabold text-[#B45309]">
                        {selectedKanji.strokes} strokes
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="rounded-lg bg-[#1A2238] px-2 py-0.5 text-[11px] font-extrabold text-white">
                          {selectedKanji.track} · Unit {selectedKanji.unitNumber}
                        </span>
                        <span className="rounded-lg bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-extrabold text-[#0369A1]">
                          Mastery {kanjiProgress[selectedKanji.id]?.masteryLevel ?? 0} / 5
                        </span>
                        {kanjiProgress[selectedKanji.id]?.traced && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-extrabold text-[#15803D]">
                            <CheckCircle2 className="w-3 h-3" /> Traced
                          </span>
                        )}
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A2238]">
                        {selectedKanji.meaning}
                      </h2>
                      <p className="text-xs font-bold text-[#64748B] mt-0.5">
                        Meanings: {selectedKanji.meanings.join(' · ')}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-1">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B91C1C] mr-1.5">
                            On’yomi
                          </span>
                          <span className="font-jp text-sm font-bold text-[#1A2238]">
                            {selectedKanji.onyomi.length > 0
                              ? selectedKanji.onyomi.join('・')
                              : '—'}
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#047857] mr-1.5">
                            Kun’yomi
                          </span>
                          <span className="font-jp text-sm font-bold text-[#1A2238]">
                            {selectedKanji.kunyomi.length > 0
                              ? selectedKanji.kunyomi.join('・')
                              : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Audio + Study Check CTA */}
                  <div className="flex flex-wrap sm:flex-col gap-2 w-full md:w-auto">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => speakJapanese(selectedKanji.audioText)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] px-3.5 py-2 text-xs font-extrabold text-[#0369A1] hover:bg-[#BAE6FD]/60 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" /> Pronounce
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(selectedKanji.audioText, { slow: true })
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-2 text-xs font-extrabold text-[#475569] hover:border-[#0284C7] cursor-pointer"
                      >
                        Slow
                      </button>
                    </div>

                    {(() => {
                      const alreadyStudied = studiedKanjiIdSet.has(selectedKanji.id);
                      return (
                        <button
                          type="button"
                          disabled={alreadyStudied}
                          onClick={() =>
                            onRecordKanjiAttempt(selectedKanji.id, true, {
                              xpDelta: 10,
                              source: 'study',
                            })
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold ${
                            alreadyStudied
                              ? 'border-2 border-[#86EFAC] bg-[#ECFDF3] text-[#15803D] cursor-default'
                              : 'bg-[#16A34A] text-white shadow-[0_3px_0_#15803D] active:translate-y-0.5 cursor-pointer'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {alreadyStudied
                            ? 'Lesson Studied ✓'
                            : 'Mark Lesson Studied (+10 XP)'}
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {/* Inner Lesson Tabs: Lesson Study vs Writing & Tracing */}
                <div className="mt-5 pt-4 border-t border-[#EFE7D8] flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => setLessonTab('overview')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        lessonTab === 'overview'
                          ? 'bg-white text-[#1A2238] shadow-xs'
                          : 'text-[#64748B]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Stroke Order, Radicals & Examples
                    </button>
                    <button
                      type="button"
                      onClick={() => setLessonTab('trace')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                        lessonTab === 'trace'
                          ? 'bg-white text-[#1A2238] shadow-xs'
                          : 'text-[#64748B]'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      Writing & Tracing Canvas
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentUnitPos <= 0}
                      onClick={() =>
                        currentUnitPos > 0 &&
                        setSelectedKanjiId(currentUnitKanji[currentUnitPos - 1].id)
                      }
                      className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#475569] disabled:opacity-40 cursor-pointer"
                    >
                      Prev Kanji
                    </button>
                    <button
                      type="button"
                      disabled={
                        currentUnitPos < 0 ||
                        currentUnitPos >= currentUnitKanji.length - 1
                      }
                      onClick={() =>
                        currentUnitPos >= 0 &&
                        currentUnitPos < currentUnitKanji.length - 1 &&
                        setSelectedKanjiId(currentUnitKanji[currentUnitPos + 1].id)
                      }
                      className="rounded-xl bg-[#1A2238] px-3 py-1.5 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
                    >
                      Next Kanji
                    </button>
                  </div>
                </div>
              </div>

              {lessonTab === 'overview' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Stroke Animator + Radical Breakdown */}
                  <div className="lg:col-span-6 space-y-5">
                    <KanjiStrokeAnimator kanji={selectedKanji} />

                    <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 space-y-3">
                      <h3 className="text-sm font-extrabold text-[#1A2238] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#D97706]" />
                        Radical & Component Breakdown
                      </h3>
                      <div className="flex items-center gap-3 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3">
                        <div className="w-12 h-12 rounded-xl bg-white border border-[#D9C7AE] flex items-center justify-center font-jp text-2xl font-bold text-[#E5484D] shrink-0">
                          {selectedKanji.radical.symbol}
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-[#1A2238]">
                            Radical: {selectedKanji.radical.name}
                          </p>
                          <p className="text-xs font-semibold text-[#64748B]">
                            Core meaning: {selectedKanji.radical.meaning}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {selectedKanji.components.map((comp, idx) => (
                          <span
                            key={idx}
                            className="rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] px-2.5 py-1 text-xs font-bold text-[#3730A3]"
                          >
                            {comp}
                          </span>
                        ))}
                      </div>

                      <p className="text-sm font-medium text-[#475569] leading-relaxed">
                        {selectedKanji.radicalHint}
                      </p>
                    </div>
                  </div>

                  {/* Right: Common Compounds + Contextual Example Sentence */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5">
                      <h3 className="text-sm font-extrabold text-[#1A2238] mb-3">
                        Common Vocabulary Compounds
                      </h3>
                      <div className="space-y-2.5">
                        {selectedKanji.compounds.map((comp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-3"
                          >
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="font-jp text-xl font-bold text-[#1A2238]">
                                  {comp.word}
                                </span>
                                <span className="font-jp text-xs font-bold text-[#0284C7]">
                                  {comp.reading}
                                </span>
                                <span className="text-xs font-semibold text-[#64748B]">
                                  ({comp.romaji})
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#334155] mt-0.5">
                                {comp.meaning}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => speakJapanese(comp.word)}
                              aria-label={`Play ${comp.word}`}
                              className="w-9 h-9 rounded-xl bg-white border border-[#D9C7AE] text-[#0284C7] hover:bg-[#E0F2FE] flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Example Sentence with Furigana, Romaji & English */}
                    <div className="rounded-3xl bg-gradient-to-br from-[#F0F9FF] to-[#FFFDF8] border-2 border-[#BAE6FD] p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1]">
                          Example Sentence in Context
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              speakJapanese(selectedKanji.exampleSentence.japanese)
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0284C7] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Play
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speakJapanese(selectedKanji.exampleSentence.japanese, {
                                slow: true,
                              })
                            }
                            className="rounded-xl bg-white border border-[#BAE6FD] px-2.5 py-1.5 text-xs font-extrabold text-[#0369A1] cursor-pointer"
                          >
                            Slow
                          </button>
                        </div>
                      </div>

                      <p className="font-jp text-xl sm:text-2xl font-bold text-[#1A2238] leading-relaxed">
                        {selectedKanji.exampleSentence.japanese}
                      </p>
                      <p className="font-jp text-sm font-semibold text-[#0369A1]">
                        {selectedKanji.exampleSentence.furigana}
                      </p>
                      <p className="text-xs font-bold text-[#64748B]">
                        {selectedKanji.exampleSentence.romaji}
                      </p>
                      <p className="text-sm font-extrabold text-[#1A2238] pt-2 border-t border-[#BAE6FD]/60">
                        “{selectedKanji.exampleSentence.english}”
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 sm:p-6">
                  <StrokeTracingPad
                    character={selectedKanji.character}
                    readingLabel={`${selectedKanji.onyomi[0] ?? ''} ${selectedKanji.kunyomi[0] ? `/ ${selectedKanji.kunyomi[0]}` : ''}`.trim()}
                    meaningLabel={selectedKanji.meaning}
                    strokeCount={selectedKanji.strokes}
                    strokeSteps={selectedKanji.strokeSteps}
                    audioText={selectedKanji.audioText}
                    onCompletePractice={() =>
                      onRecordKanjiAttempt(selectedKanji.id, true, {
                        traced: true,
                        xpDelta: 12,
                      })
                    }
                  />
                </div>
              )}
            </motion.section>
          ) : (
            <motion.section
              key={`units-${activeLevel}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {units.map((unit) => (
                <div
                  key={`${unit.track}-u${unit.unitNumber}`}
                  className={`rounded-[26px] border-2 p-5 transition-all ${
                    unit.unlocked
                      ? 'bg-[#FFFDF8] border-[#E7DCCD] shadow-xs'
                      : 'bg-[#F5F1E8]/80 border-[#E5DDD0] opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-xl px-2.5 py-0.5 text-[11px] font-extrabold ${
                            unit.unlocked
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          {unit.track} Unit {unit.unitNumber}
                        </span>
                        {!unit.unlocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B]">
                            <Lock className="w-3 h-3" /> Study 3 Kanji in Unit{' '}
                            {unit.unitNumber - 1} to unlock
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-extrabold text-[#1A2238] mt-1">
                        {unit.unitTitle}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-extrabold text-[#16A34A]">
                        {unit.studiedCount}/{unit.totalCount} studied
                      </p>
                      <p className="text-[11px] font-bold text-[#64748B]">
                        {unit.masteredCount} mastered
                      </p>
                    </div>
                  </div>

                  {/* 5 Kanji Tiles */}
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {unit.kanji.map((k) => {
                      const rec = kanjiProgress[k.id];
                      const level = rec?.masteryLevel ?? 0;
                      const isWeak = Boolean(rec && rec.weakCount > 0 && level < 4);

                      return (
                        <button
                          key={k.id}
                          type="button"
                          disabled={!unit.unlocked}
                          onClick={() => {
                            setLessonTab('overview');
                            setSelectedKanjiId(k.id);
                          }}
                          className={`group relative min-w-0 rounded-2xl border-2 p-2.5 text-center transition-all ${
                            unit.unlocked
                              ? level >= 4
                                ? 'bg-[#ECFDF5] border-[#86EFAC] hover:border-[#16A34A] cursor-pointer'
                                : isWeak
                                  ? 'bg-[#FFF7ED] border-[#FDBA74] hover:border-[#EA580C] cursor-pointer'
                                  : 'bg-white border-[#E7DCCD] hover:border-[#E5484D] hover:-translate-y-0.5 cursor-pointer'
                              : 'bg-[#EFECE4] border-[#DDD6C7] cursor-not-allowed'
                          }`}
                        >
                          <div className="font-jp text-2xl sm:text-3xl font-bold text-[#1A2238] leading-tight">
                            {k.character}
                          </div>
                          <div
                            title={k.meaning}
                            className="w-full text-[10px] leading-tight font-extrabold text-[#64748B] mt-1 min-h-[2.4em] flex items-center justify-center text-center break-words line-clamp-2"
                          >
                            {k.meaning.split('/')[0].trim()}
                          </div>
                          {/* Mastery 5-dot bar */}
                          <div className="mt-1.5 flex items-center justify-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((dot) => (
                              <span
                                key={dot}
                                className={`w-1.5 h-1.5 rounded-full ${
                                  dot <= level
                                    ? level >= 4
                                      ? 'bg-[#16A34A]'
                                      : 'bg-[#0284C7]'
                                    : 'bg-[#E2E8F0]'
                                }`}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </motion.section>
          )}
        </AnimatePresence>
      )}

      {/* SUB-TAB 2: 7 FOCUSED SKILL DRILLS */}
      {subTab === 'drills' && (
        <section className="space-y-5">
          {/* Drill Mode Selector */}
          <div className="rounded-[26px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1A2238]">
                  Choose Kanji Activity Mode ({activeLevel})
                </h2>
                <p className="text-xs font-semibold text-[#64748B]">
                  Every answer updates per-Kanji mastery and spaced-review readiness.
                </p>
              </div>

              <button
                type="button"
                disabled={allWeakKanji.length === 0}
                onClick={() => {
                  const nextWeak = !weakOnly;
                  setWeakOnly(nextWeak);
                  startDrillSession(drillMode, nextWeak);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 ${
                  weakOnly
                    ? 'bg-[#FFF7ED] border-[#EA580C] text-[#C2410C]'
                    : 'bg-[#FAF4E8] border-[#E7DCCD] text-[#475569]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Weak Kanji Only ({allWeakKanji.length})
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {DRILL_MODE_META.map((m) => {
                const active = drillMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setDrillMode(m.id);
                      startDrillSession(m.id, weakOnly);
                    }}
                    className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1A2238] border-[#1A2238] text-white shadow-xs'
                        : 'bg-white border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold">{m.label}</span>
                      <span
                        className={`font-jp text-[11px] font-bold ${
                          active ? 'text-[#FCD34D]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {m.japanese}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Drill Runner */}
          {drillDone ? (
            <div className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-6 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#1A2238]">
                Drill Session Complete!
              </h3>
              <p className="text-sm font-bold text-[#475569]">
                You scored {drillScore} / {drillQuestions.length} (
                {Math.round((drillScore / Math.max(1, drillQuestions.length)) * 100)}%) in{' '}
                {DRILL_MODE_META.find((d) => d.id === drillMode)?.label}.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startDrillSession(drillMode, weakOnly)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#E5484D] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#B91C1C] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" /> New Round
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('path')}
                  className="rounded-2xl bg-[#FAF4E8] border-2 border-[#E7DCCD] px-5 py-2.5 text-sm font-extrabold text-[#1A2238] cursor-pointer"
                >
                  Return to Units
                </button>
              </div>
            </div>
          ) : drillQuestions[drillIdx] ? (
            (() => {
              const q = drillQuestions[drillIdx];
              const isCorrectChoice = drillChoice === q.correctOptionId;
              return (
                <div className="rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-xl bg-[#E0F2FE] px-3 py-1 text-xs font-extrabold text-[#0369A1]">
                      {q.badge} · {activeLevel}
                    </span>
                    <span className="text-xs font-extrabold text-[#64748B]">
                      Question {drillIdx + 1} / {drillQuestions.length} · Score {drillScore}
                    </span>
                  </div>

                  <div className="rounded-3xl bg-[#FAF4E8] border border-[#E7DCCD] p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-[#475569]">{q.prompt}</p>
                    <p
                      className={`font-jp font-bold text-[#1A2238] ${
                        q.japaneseCue.length <= 2
                          ? 'text-6xl'
                          : q.japaneseCue.length <= 8
                            ? 'text-4xl'
                            : 'text-2xl'
                      }`}
                    >
                      {q.japaneseCue}
                    </p>
                    {q.subCue && (
                      <p className="text-xs font-bold text-[#64748B]">{q.subCue}</p>
                    )}
                    {q.audioText && (
                      <button
                        type="button"
                        onClick={() => speakJapanese(q.audioText!)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#D9C7AE] px-3 py-1.5 text-xs font-extrabold text-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Listen
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt) => {
                      const picked = drillChoice === opt.id;
                      const isRight = opt.id === q.correctOptionId;
                      let btnClass =
                        'bg-white border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]';
                      if (drillChoice !== null) {
                        if (isRight) {
                          btnClass = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                        } else if (picked && !isRight) {
                          btnClass = 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]';
                        } else {
                          btnClass = 'bg-[#FAF4E8]/60 border-[#E7DCCD] text-[#94A3B8]';
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={drillChoice !== null}
                          onClick={() => handleSelectDrillOption(opt.id)}
                          className={`rounded-2xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer ${btnClass}`}
                        >
                          <div className="font-jp text-lg font-extrabold">{opt.label}</div>
                          {opt.sublabel && (
                            <div className="text-xs font-semibold opacity-80 mt-0.5">
                              {opt.sublabel}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {drillChoice !== null && (
                    <div
                      className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCorrectChoice
                          ? 'bg-[#ECFDF5] border-[#86EFAC]'
                          : 'bg-[#FEF2F2] border-[#FECACA]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isCorrectChoice ? (
                          <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                        )}
                        <p className="text-sm font-semibold text-[#1A2238]">
                          {q.explanation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleNextDrill}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white shrink-0 cursor-pointer"
                      >
                        {drillIdx + 1 >= drillQuestions.length ? 'Finish' : 'Next'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          ) : null}
        </section>
      )}

      {/* SUB-TAB 3: 60-SECOND TIMED KANJI CHALLENGE */}
      {subTab === 'timed' && (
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
                onClick={handleStartTimedSprint}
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
                onClick={handleStartTimedSprint}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E5484D] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#B91C1C] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Play Again
              </button>
            </div>
          ) : timedQuestions[timedIdx] ? (
            (() => {
              const q = timedQuestions[timedIdx];
              return (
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
                      {q.badge}
                    </span>
                    <p className="text-sm font-bold text-[#475569]">{q.prompt}</p>
                    <p className="font-jp text-5xl font-bold text-[#1A2238]">
                      {q.japaneseCue}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleTimedAnswer(opt.id)}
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
              );
            })()
          ) : null}
        </section>
      )}

      {/* SUB-TAB 4: LEVEL-WISE KANJI ASSESSMENTS */}
      {subTab === 'assessment' && (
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
                compounds, sentence completion, and stroke counts across all {levelStats.total}{' '}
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
                onClick={handleStartAssessment}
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
                        onClick={handleStartAssessment}
                        className="rounded-xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                      >
                        Retake Assessment
                      </button>
                      <button
                        type="button"
                        onClick={() => setExamActive(false)}
                        className="rounded-xl bg-white border border-[#E7DCCD] px-4 py-2 text-xs font-extrabold text-[#1A2238] cursor-pointer"
                      >
                        Overview
                      </button>
                    </div>
                  </div>

                  {/* Answer Review */}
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
          ) : examQuestions[examIdx] ? (
            (() => {
              const q = examQuestions[examIdx];
              const picked = examAnswers[q.id];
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
                      {q.badge}
                    </p>
                    <p className="text-sm font-bold text-[#475569]">{q.prompt}</p>
                    <p className="font-jp text-4xl font-bold text-[#1A2238]">
                      {q.japaneseCue}
                    </p>
                    {q.subCue && (
                      <p className="text-xs font-semibold text-[#64748B]">{q.subCue}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt) => {
                      const isSelected = picked === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setExamAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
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
                      onClick={() => setExamIdx((i) => Math.max(0, i - 1))}
                      className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-2 text-xs font-extrabold text-[#475569] disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>

                    {examIdx + 1 < examQuestions.length ? (
                      <button
                        type="button"
                        onClick={() => setExamIdx((i) => i + 1)}
                        className="rounded-xl bg-[#1A2238] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={answeredCount < examQuestions.length}
                        onClick={handleSubmitAssessment}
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
      )}
    </div>
  );
};
