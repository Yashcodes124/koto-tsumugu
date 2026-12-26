import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  PenTool,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  JlptTrack,
  LearnerProgress,
  PracticeCategory,
} from '../../types/adventure';
import type { KanjiEntry, SkillDomain } from '../../types/curriculum';
import { CHARACTERS, pickCharacterLine } from '../../data/characters';
import { PRACTICE_QUESTIONS } from '../../data/practiceData';
import { ALL_VOCABULARY } from '../../data/vocabulary';
import { ALL_GRAMMAR } from '../../data/grammar';
import { ALL_KANJI } from '../../data/kanji';
import { READING_PASSAGES } from '../../data/reading';
import { WRITING_PROMPTS } from '../../data/writing';
import { checkSentenceSequence } from '../../utils/progression';
import { orderOptionsDeterministically } from '../../utils/optionOrder';
import { resolveReadingParagraphs } from '../../utils/studyLogic';
import { evaluateWritingResponse } from '../../utils/writingEvaluator';
import { playFeedbackTone, speakJapanese, stopJapaneseSpeech } from '../../utils/audio';
import { CompanionAvatar } from '../character/CompanionAvatar';
import {
  AnimatedProgressBar,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
} from '../ui/AdventureMotion';
import { KanaStudio } from '../practice/KanaStudio';
import { StrokeTracingPad } from '../practice/StrokeTracingPad';

interface PracticeViewProps {
  progress: LearnerProgress;
  initialCategory?: PracticeCategory;
  onEarnPracticeXp: (
    xp: number,
    markComplete?: boolean,
    questionId?: string,
    sessionId?: string
  ) => void;
  onRecordSkillAttempt: (
    domain: SkillDomain,
    isCorrect: boolean,
    xpDelta?: number
  ) => void;
  onRecordReadingAnswer?: (
    questionId: string,
    optionId: string,
    isCorrect: boolean,
    xpDelta?: number
  ) => void;
  onToggleKanaMastery: (kanaId: string) => void;
  onCompleteWriting?: (promptId: string, xpDelta?: number) => void;
  onUpdateWritingDraft?: (promptId: string, text: string) => void;
  onToggleWritingChecklist?: (checkKey: string, checked: boolean) => void;
  onOpenKanjiCenter?: () => void;
}

type TrackFilter = 'All' | JlptTrack;

const CATEGORIES: {
  id: PracticeCategory;
  label: string;
  japanese: string;
  description: string;
}[] = [
  {
    id: 'kana',
    label: 'Kana Studio',
    japanese: 'かな',
    description: 'Complete 46 Hiragana & 46 Katakana charts, drills, look-alikes, and stroke tracing.',
  },
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    japanese: 'ことば',
    description: 'Build vivid mental connections for Foundation through JLPT N3 Japanese words.',
  },
  {
    id: 'grammar',
    label: 'Grammar',
    japanese: 'ぶんぽう',
    description: 'Master structured patterns, formations, common mistakes, and polite usage.',
  },
  {
    id: 'sentence',
    label: 'Sentences',
    japanese: 'ぶんづくり',
    description: 'Snap Japanese word tiles into authentic Subject–Object–Verb order.',
  },
  {
    id: 'reading',
    label: 'Reading',
    japanese: 'どっかい',
    description: 'Read graded Japanese journals, notices, and essays with glossaries and checks.',
  },
  {
    id: 'writing',
    label: 'Writing',
    japanese: 'さくぶん',
    description: 'Trace characters on canvas and write guided messages, paragraphs, and diaries.',
  },
];

const TRACK_FILTERS: TrackFilter[] = ['All', 'Foundation', 'N5', 'N4', 'N3'];

export const PracticeView: React.FC<PracticeViewProps> = ({
  progress,
  initialCategory,
  onEarnPracticeXp,
  onRecordSkillAttempt,
  onRecordReadingAnswer,
  onToggleKanaMastery,
  onCompleteWriting,
  onUpdateWritingDraft,
  onToggleWritingChecklist,
  onOpenKanjiCenter,
}) => {
  const [category, setCategory] = useState<PracticeCategory>(
    initialCategory && initialCategory !== 'kanji' ? initialCategory : 'kana'
  );
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('All');
  const [showStudyGuide, setShowStudyGuide] = useState(false);
  const [studySearch, setStudySearch] = useState('');
  const [studyTopicFilter, setStudyTopicFilter] = useState<string>('All');

  // Drill state (vocab / grammar / sentence)
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
    detail: string;
  } | null>(null);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const sessionCounterRef = useRef(1);
  const makeSessionId = (cat: PracticeCategory, track: TrackFilter) =>
    `prac:${cat}:${track}:${Date.now()}:${sessionCounterRef.current++}`;
  const [drillSessionId, setDrillSessionId] = useState(() =>
    makeSessionId(
      initialCategory && initialCategory !== 'kanji' ? initialCategory : 'kana',
      'All'
    )
  );

  // Reading state
  const [readingId, setReadingId] = useState<string>(READING_PASSAGES[0].id);
  const [readingMode, setReadingMode] = useState<'study' | 'challenge'>('study');
  const [showReadingRomaji, setShowReadingRomaji] = useState(false);
  const [showReadingFurigana, setShowReadingFurigana] = useState(true);
  const [showChallengeGlossary, setShowChallengeGlossary] = useState(false);
  const [localReadingAnswers, setLocalReadingAnswers] = useState<Record<string, string>>({});
  const readingAnswers = progress.skillMastery?.readingAnswers ?? localReadingAnswers;

  // Writing state (persisted drafts, checklist, and completed IDs)
  const [writingSubMode, setWritingSubMode] = useState<'kanji_trace' | 'composition'>(
    'kanji_trace'
  );
  const [selectedKanji, setSelectedKanji] = useState<KanjiEntry>(ALL_KANJI[0]);
  const [writingPromptId, setWritingPromptId] = useState<string>(WRITING_PROMPTS[0].id);
  const [writingStageFilter, setWritingStageFilter] = useState<'All' | 1 | 2 | 3 | 4>('All');
  const [draftsByPromptId, setDraftsByPromptId] = useState<Record<string, string>>(
    () => ({ ...(progress.skillMastery?.writingDrafts ?? {}) })
  );
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [showWritingModelKana, setShowWritingModelKana] = useState(true);
  const [showGrammarKana, setShowGrammarKana] = useState(true);
  const [localChecklistItems, setLocalChecklistItems] = useState<Record<string, boolean>>(
    () => ({ ...(progress.skillMastery?.writingChecklist ?? {}) })
  );
  const checkedChecklistItems =
    progress.skillMastery?.writingChecklist ?? localChecklistItems;
  const [localCompletedPromptIds, setLocalCompletedPromptIds] = useState<string[]>([]);
  const completedPromptIds =
    progress.skillMastery?.writingCompletedIds ?? localCompletedPromptIds;
  const practiceAwardedIdSet = useMemo(
    () => new Set(progress.skillMastery?.practiceAwardedIds ?? []),
    [progress.skillMastery?.practiceAwardedIds]
  );

  // Debounce draft persistence so typing never triggers per-keystroke cloud writes
  const draftSaveTimerRef = useRef<number | null>(null);
  const pendingDraftRef = useRef<{ promptId: string; text: string } | null>(null);

  const flushPendingDraft = () => {
    if (draftSaveTimerRef.current !== null) {
      window.clearTimeout(draftSaveTimerRef.current);
      draftSaveTimerRef.current = null;
    }
    if (pendingDraftRef.current && onUpdateWritingDraft) {
      const { promptId, text } = pendingDraftRef.current;
      pendingDraftRef.current = null;
      onUpdateWritingDraft(promptId, text);
    }
  };

  useEffect(() => {
    return () => {
      flushPendingDraft();
      stopJapaneseSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-hydrate local drafts if progress object switches account/reset
  useEffect(() => {
    setDraftsByPromptId((prev) => {
      const persisted = progress.skillMastery?.writingDrafts ?? {};
      if (pendingDraftRef.current) {
        return {
          ...persisted,
          [pendingDraftRef.current.promptId]: pendingDraftRef.current.text,
        };
      }
      if (Object.keys(persisted).length === 0 && Object.keys(prev).length === 0) {
        return prev;
      }
      return { ...persisted };
    });
  }, [progress.skillMastery?.writingDrafts]);

  useEffect(() => {
    if (initialCategory && initialCategory !== 'kanji') {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  const activeMeta = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];

  const questions = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (q.category !== category) return false;
      if (trackFilter === 'All') return true;
      return q.track === trackFilter;
    });
  }, [category, trackFilter]);

  const current = questions[index];
  const orderedCurrentOptions = useMemo(
    () =>
      current?.options
        ? orderOptionsDeterministically(
            current.options,
            `practice:${current.id}`
          )
        : [],
    [current]
  );

  const filteredReadingPassages = useMemo(() => {
    if (trackFilter === 'All') return READING_PASSAGES;
    return READING_PASSAGES.filter((p) => p.track === trackFilter);
  }, [trackFilter]);

  const activePassage =
    filteredReadingPassages.find((p) => p.id === readingId) ??
    filteredReadingPassages[0] ??
    READING_PASSAGES[0];

  const filteredKanji = useMemo(() => {
    if (trackFilter === 'All' || trackFilter === 'Foundation') return ALL_KANJI;
    return ALL_KANJI.filter((k) => k.track === trackFilter);
  }, [trackFilter]);

  const filteredWritingPrompts = useMemo(() => {
    const base =
      trackFilter === 'All'
        ? WRITING_PROMPTS
        : WRITING_PROMPTS.filter((p) => p.track === trackFilter);
    return [...base].sort((a, b) => (a.stage ?? 99) - (b.stage ?? 99));
  }, [trackFilter]);

  const availableWritingStages = useMemo(() => {
    const stages = new Set<1 | 2 | 3 | 4>();
    for (const p of filteredWritingPrompts) {
      if (p.stage) stages.add(p.stage);
    }
    return ([1, 2, 3, 4] as const).filter((s) => stages.has(s));
  }, [filteredWritingPrompts]);

  const visibleWritingPrompts = useMemo(() => {
    if (writingStageFilter === 'All' || availableWritingStages.length === 0) {
      return filteredWritingPrompts;
    }
    return filteredWritingPrompts.filter((p) => p.stage === writingStageFilter);
  }, [filteredWritingPrompts, writingStageFilter, availableWritingStages]);

  const activeWritingPrompt =
    visibleWritingPrompts.find((p) => p.id === writingPromptId) ??
    visibleWritingPrompts[0] ??
    filteredWritingPrompts[0] ??
    WRITING_PROMPTS[0];

  const compositionText = draftsByPromptId[activeWritingPrompt.id] ?? '';
  const updateCompositionText = (next: string | ((prev: string) => string)) => {
    const targetId = activeWritingPrompt.id;
    setDraftsByPromptId((prev) => {
      const currentDraft = prev[targetId] ?? '';
      const resolved = (typeof next === 'function' ? next(currentDraft) : next).slice(
        0,
        2000
      );
      if (onUpdateWritingDraft) {
        pendingDraftRef.current = { promptId: targetId, text: resolved };
        if (draftSaveTimerRef.current !== null) {
          window.clearTimeout(draftSaveTimerRef.current);
        }
        draftSaveTimerRef.current = window.setTimeout(() => {
          flushPendingDraft();
        }, 500);
      }
      return { ...prev, [targetId]: resolved };
    });
  };

  const studyTopics = useMemo(() => {
    const base =
      trackFilter === 'All'
        ? ALL_VOCABULARY
        : ALL_VOCABULARY.filter((v) => v.track === trackFilter);
    return ['All', ...Array.from(new Set(base.map((v) => v.topic)))];
  }, [trackFilter]);

  const filteredStudyVocab = useMemo(() => {
    const q = studySearch.trim().toLowerCase();
    return ALL_VOCABULARY.filter((v) => {
      if (trackFilter !== 'All' && v.track !== trackFilter) return false;
      if (studyTopicFilter !== 'All' && v.topic !== studyTopicFilter) {
        return false;
      }
      if (!q) return true;
      return (
        v.japanese.toLowerCase().includes(q) ||
        v.reading.toLowerCase().includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q)
      );
    });
  }, [trackFilter, studyTopicFilter, studySearch]);

  const filteredStudyGrammar = useMemo(() => {
    const q = studySearch.trim().toLowerCase();
    return ALL_GRAMMAR.filter((g) => {
      if (trackFilter !== 'All' && g.track !== trackFilter) return false;
      if (!q) return true;
      return (
        g.pattern.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        g.explanation.toLowerCase().includes(q)
      );
    });
  }, [trackFilter, studySearch]);

  const resetDrillState = (
    nextCat: PracticeCategory = category,
    nextTrack: TrackFilter = trackFilter
  ) => {
    setIndex(0);
    setSelectedId(null);
    setBuiltTiles([]);
    setFeedback(null);
    setSessionXp(0);
    setSessionDone(false);
    setDrillSessionId(makeSessionId(nextCat, nextTrack));
  };

  const handleSwitchCategory = (nextCat: PracticeCategory) => {
    flushPendingDraft();
    stopJapaneseSpeech();
    setCategory(nextCat);
    setShowStudyGuide(false);
    setStudySearch('');
    setStudyTopicFilter('All');
    setWritingStageFilter('All');
    resetDrillState(nextCat, trackFilter);
  };

  const handleSelectTrackFilter = (nextTrack: TrackFilter) => {
    setTrackFilter(nextTrack);
    setStudyTopicFilter('All');
    setWritingStageFilter('All');
    resetDrillState(category, nextTrack);
  };

  const handleToggleTile = (tileIdx: number) => {
    if (feedback?.correct) return;
    playFeedbackTone('tap');
    setFeedback(null);
    setBuiltTiles((prev) =>
      prev.includes(tileIdx)
        ? prev.filter((i) => i !== tileIdx)
        : [...prev, tileIdx]
    );
  };

  const handleCheck = () => {
    if (!current) return;
    const isCorrect =
      current.kind === 'sentence'
        ? checkSentenceSequence(
            builtTiles.map((i) => (current.wordTiles ?? [])[i]),
            current.correctSequence ?? []
          )
        : selectedId === current.correctOptionId;

    const domain: SkillDomain =
      category === 'vocabulary' ? 'vocabulary' : 'grammar';

    onRecordSkillAttempt(domain, isCorrect, 0);

    if (isCorrect) {
      playFeedbackTone('correct');
      if (current.audioText) speakJapanese(current.audioText);
      const isLast = index + 1 >= questions.length;
      const alreadyEarned = practiceAwardedIdSet.has(current.id);
      const awardedXp = alreadyEarned ? 0 : current.xpReward;
      onEarnPracticeXp(current.xpReward, isLast, current.id, drillSessionId);
      setSessionXp((x) => x + awardedXp);
      setFeedback({
        correct: true,
        message: pickCharacterLine(CHARACTERS.ren.correctLines, index),
        detail: alreadyEarned
          ? `Replay complete (XP already earned) · ${current.explanation}`
          : current.explanation,
      });
    } else {
      playFeedbackTone('encourage');
      setFeedback({
        correct: false,
        message: pickCharacterLine(CHARACTERS.mochi.encourageLines, index),
        detail: current.explanation,
      });
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      setBuiltTiles([]);
      setFeedback(null);
    } else {
      setSessionDone(true);
      playFeedbackTone('celebrate');
    }
  };

  const handleJumpToKanjiTrace = (kanji: KanjiEntry) => {
    setSelectedKanji(kanji);
    setWritingSubMode('kanji_trace');
    setCategory('writing');
    setShowStudyGuide(false);
  };

  const canCheck =
    current?.kind === 'sentence' ? builtTiles.length > 0 : selectedId !== null;

  const isDrillCategory =
    category === 'vocabulary' ||
    category === 'grammar' ||
    category === 'sentence';

  const supportsStudyGuide =
    category === 'vocabulary' || category === 'grammar';

  const writingEvaluation = useMemo(
    () => evaluateWritingResponse(compositionText, activeWritingPrompt),
    [compositionText, activeWritingPrompt]
  );
  const keywordMatches = writingEvaluation.expressionResults;
  const matchedKeywordCount = writingEvaluation.matchedCount;
  const writingValidation = writingEvaluation;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#2563EB]">
            Interactive Dojo · Foundation → JLPT N3 Skill Studios
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
            Practice Studio
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onOpenKanjiCenter && (
            <button
              type="button"
              onClick={onOpenKanjiCenter}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 font-display text-xs font-bold text-[#B45309] transition-colors hover:border-[#D97706] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Dedicated Kanji Center ({ALL_KANJI.length} Kanji)</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {supportsStudyGuide && (
            <button
              type="button"
              onClick={() => setShowStudyGuide((v) => !v)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 font-display text-xs font-bold transition-colors whitespace-nowrap ${
                showStudyGuide
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8]'
              }`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>
                {showStudyGuide ? 'Back to Interactive Drill' : `Open ${activeMeta.label} Study Bank`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Category Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Practice categories"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-[#DCE4F0] bg-white p-2"
      >
        {CATEGORIES.map((cat) => {
          const active = cat.id === category;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSwitchCategory(cat.id)}
              className={`min-h-[40px] flex-1 rounded-xl px-3 py-2 font-display text-xs font-bold transition-colors sm:text-sm whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[#F6F8FC] hover:text-[#172033]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Level Filter Bar for non-Kana sections */}
      {category !== 'kana' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-[#64748B]">Level:</span>
            {TRACK_FILTERS.map((tr) => {
              const active = trackFilter === tr;
              return (
                <button
                  key={tr}
                  type="button"
                  onClick={() => handleSelectTrackFilter(tr)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#172033] text-white'
                      : 'border border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8]'
                  }`}
                >
                  {tr}
                </button>
              );
            })}
          </div>
          {isDrillCategory && !showStudyGuide && (
            <span className="font-mono text-xs font-semibold text-[#64748B]">
              {questions.length} drill items available
            </span>
          )}
        </div>
      )}

      {/* KANA STUDIO */}
      {category === 'kana' ? (
        <KanaStudio
          masteredIds={progress.skillMastery?.kanaMasteredIds ?? []}
          onToggleKanaMastery={onToggleKanaMastery}
          onRecordKanaAttempt={(ok, xp) => onRecordSkillAttempt('kana', ok, xp)}
          onRecordWritingPractice={() => onRecordSkillAttempt('writing', true, 10)}
        />
      ) : null}

      {/* STUDY REFERENCE BANK (Vocab / Grammar) */}
      {supportsStudyGuide && showStudyGuide ? (
        <section className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF2F9] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                Structured Curriculum Reference · {trackFilter} ·{' '}
                {category === 'vocabulary'
                  ? `${filteredStudyVocab.length} words`
                  : `${filteredStudyGrammar.length} patterns`}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-extrabold text-[#172033]">
                {activeMeta.label} Bank ({activeMeta.japanese})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(category === 'vocabulary' || category === 'grammar') && (
                <input
                  type="search"
                  value={studySearch}
                  onChange={(e) => setStudySearch(e.target.value)}
                  placeholder={
                    category === 'vocabulary'
                      ? 'Search Japanese, reading, English...'
                      : 'Search pattern or meaning...'
                  }
                  aria-label={`Search ${activeMeta.label} bank`}
                  className="min-h-[38px] w-56 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 py-1.5 text-xs font-medium text-[#172033] outline-none focus-visible:border-[#2563EB] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
                />
              )}
              <button
                type="button"
                onClick={() => setShowStudyGuide(false)}
                className="btn-tactile-indigo inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 font-display text-xs font-bold"
              >
                <span>Practice Drills</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {category === 'vocabulary' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {studyTopics.map((topic) => {
                  const active = studyTopicFilter === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setStudyTopicFilter(topic)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#DCE4F0] bg-[#F8FAFD] text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8]'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredStudyVocab.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-[#2563EB]">
                            {item.track} · {item.topic}
                          </span>
                          <p className="mt-0.5 font-sans text-xl font-extrabold text-[#172033]">
                            {item.japanese}
                          </p>
                          <p className="text-xs font-semibold text-[#64748B]">
                            {item.reading} · <span className="font-mono">{item.romaji}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Play ${item.japanese}`}
                          onClick={() => speakJapanese(item.audioText)}
                          className="rounded-lg border border-[#DCE4F0] bg-white p-2 text-[#2563EB] hover:bg-[#EFF6FF]"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-2 font-display text-sm font-bold text-[#172033]">
                        {item.english}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-2.5 text-xs">
                      <p className="font-sans font-bold text-[#172033]">
                        {item.exampleSentence}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                        {item.exampleRomaji}
                      </p>
                      <p className="mt-0.5 text-[#64748B]">{item.exampleEnglish}</p>
                      {item.exampleNote && (
                        <p className="mt-1 text-[11px] font-medium text-[#2563EB]">
                          Note: {item.exampleNote}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {category === 'grammar' && (
            <div className="space-y-4">
              {filteredStudyGrammar.some((g) => g.examples.some((ex) => ex.furigana)) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowGrammarKana((v) => !v)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      showGrammarKana
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    <span>{showGrammarKana ? 'Hide Kana' : 'Show Kana'}</span>
                  </button>
                </div>
              )}
              {filteredStudyGrammar.map((g) => (
                <article
                  key={g.id}
                  className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#2563EB]">
                        {g.track} Pattern
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-[#172033]">
                        {g.pattern} — {g.meaning}
                      </h3>
                    </div>
                    <span className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 font-mono text-xs font-bold text-[#1D4ED8]">
                      {g.formation}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    {g.explanation}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {g.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3"
                      >
                        <div className="min-w-0">
                          {showGrammarKana && ex.furigana && (
                            <p className="font-sans text-[11px] font-medium leading-relaxed text-[#2563EB]">
                              {ex.furigana}
                            </p>
                          )}
                          <p className="font-sans text-sm font-bold text-[#172033]">
                            {ex.japanese}
                          </p>
                          <p className="font-mono text-[11px] text-[#64748B]">
                            {ex.romaji}
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {ex.english}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hear example ${i + 1}`}
                          onClick={() => speakJapanese(ex.japanese)}
                          className="shrink-0 rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] p-1.5 text-[#2563EB] hover:bg-[#EFF6FF]"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {g.commonMistakes.length > 0 && (
                    <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                      <strong className="font-bold">Watch out: </strong>
                      {g.commonMistakes.join(' · ')}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* READING COMPREHENSION STUDIO */}
      {category === 'reading' ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-semibold text-[#64748B]">
              {filteredReadingPassages.length} graded passages ({trackFilter})
            </span>
            <div className="inline-flex rounded-xl border border-[#DCE4F0] bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setReadingMode('study');
                  setShowReadingFurigana(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  readingMode === 'study'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#475569] hover:text-[#172033]'
                }`}
              >
                Study Mode (Helpers Open)
              </button>
              <button
                type="button"
                onClick={() => {
                  setReadingMode('challenge');
                  setShowReadingRomaji(false);
                  setShowReadingFurigana(false);
                  setShowChallengeGlossary(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  readingMode === 'challenge'
                    ? 'bg-[#172033] text-white'
                    : 'text-[#475569] hover:text-[#172033]'
                }`}
              >
                Challenge Mode (Native Text)
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredReadingPassages.map((p) => {
              const active = p.id === activePassage.id;
              const answeredCount = p.questions.filter(
                (q) => readingAnswers[q.id] !== undefined
              ).length;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    stopJapaneseSpeech();
                    setReadingId(p.id);
                    setShowReadingRomaji(false);
                    setShowChallengeGlossary(false);
                  }}
                  className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                    active
                      ? 'border-[#2563EB] bg-[#EFF6FF]'
                      : 'border-[#DCE4F0] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#2563EB]">
                      {p.track} · {p.genre}
                    </p>
                    {answeredCount > 0 && (
                      <span className="font-mono text-[10px] font-bold text-[#16A34A]">
                        {answeredCount}/{p.questions.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-display text-sm font-extrabold text-[#172033]">
                    {p.title}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-[#64748B]">
                    {p.japaneseTitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#2563EB]">
                  {activePassage.track} Reading · {activePassage.genre}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                  {activePassage.title}{' '}
                  <span className="font-sans text-lg font-bold text-[#64748B]">
                    ({activePassage.japaneseTitle})
                  </span>
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(activePassage.paragraphs.join(' '), {
                      slow: false,
                    })
                  }
                  className="btn-tactile-indigo inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Listen Aloud</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(activePassage.paragraphs.join(' '), {
                      slow: true,
                    })
                  }
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 py-2 text-xs font-bold text-[#475569] hover:border-[#2563EB]"
                >
                  Slow
                </button>
                {activePassage.furiganaParagraphs && (
                  <button
                    type="button"
                    onClick={() => setShowReadingFurigana((v) => !v)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      showReadingFurigana
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    <span>{showReadingFurigana ? 'Hide Furigana' : 'Kana Reading'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowReadingRomaji((v) => !v)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  {showReadingRomaji ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{showReadingRomaji ? 'Hide Support' : 'Translation & Romaji'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 space-y-4">
              {activePassage.paragraphs.map((para, i) => (
                <div key={i} className="space-y-1">
                  <p className="font-sans text-lg leading-relaxed font-medium text-[#172033]">
                    {para}
                  </p>
                  {showReadingFurigana && activePassage.furiganaParagraphs?.[i] && (
                    <p className="font-sans text-sm leading-relaxed text-[#2563EB]">
                      {activePassage.furiganaParagraphs[i]}
                    </p>
                  )}
                </div>
              ))}
              {showReadingRomaji && (() => {
                const englishParas = resolveReadingParagraphs(
                  activePassage.englishParagraphs,
                  activePassage.englishTranslation,
                  activePassage.paragraphs.length
                );
                const romajiParas = resolveReadingParagraphs(
                  activePassage.romajiParagraphs,
                  activePassage.romajiSummary,
                  activePassage.paragraphs.length
                );
                return (
                  <div className="mt-3 space-y-3 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
                    {englishParas.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-bold text-[#172033]">English Meaning</p>
                        {englishParas.map((para, pIdx) => (
                          <p key={`en-${pIdx}`} className="text-[#334155]">
                            {para}
                          </p>
                        ))}
                      </div>
                    )}
                    {romajiParas.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-bold text-[#172033]">Romaji Guide</p>
                        {romajiParas.map((para, pIdx) => (
                          <p key={`ro-${pIdx}`} className="font-mono text-[11.5px] leading-relaxed text-[#475569]">
                            {para}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Key Glossary */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Passage Glossary
                </p>
                {readingMode === 'challenge' && (
                  <button
                    type="button"
                    onClick={() => setShowChallengeGlossary((v) => !v)}
                    className="text-xs font-bold text-[#2563EB] hover:underline"
                  >
                    {showChallengeGlossary ? 'Hide Glossary' : 'Reveal Glossary Hint'}
                  </button>
                )}
              </div>
              {(readingMode === 'study' || showChallengeGlossary) && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {activePassage.glossary.map((g, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs"
                    >
                      <span className="font-sans font-bold text-[#172033]">
                        {g.term}
                      </span>{' '}
                      <span className="text-[#2563EB]">({g.reading})</span> —{' '}
                      <span className="text-[#475569]">{g.meaning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comprehension Questions */}
            <div className="space-y-4 border-t border-[#EDF2F9] pt-5">
              <h3 className="font-display text-base font-extrabold text-[#172033]">
                Comprehension Check
              </h3>
              {activePassage.questions.map((q, qIdx) => {
                const picked = readingAnswers[q.id];
                const isCorrect = picked === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 space-y-3"
                  >
                    <p className="font-display text-sm font-bold text-[#172033]">
                      Q{qIdx + 1}. {q.prompt}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {orderOptionsDeterministically(
                        q.options,
                        `reading:${activePassage.id}:${q.id}`
                      ).map((opt) => {
                        const selected = picked === opt.id;
                        const rightOpt = opt.id === q.correctOptionId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(picked)}
                            onClick={() => {
                              if (readingAnswers[q.id]) return;
                              const xpDelta = rightOpt ? 20 : 5;
                              if (onRecordReadingAnswer) {
                                onRecordReadingAnswer(q.id, opt.id, rightOpt, xpDelta);
                              } else {
                                setLocalReadingAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt.id,
                                }));
                                onRecordSkillAttempt('reading', rightOpt, xpDelta);
                              }
                              playFeedbackTone(rightOpt ? 'correct' : 'encourage');
                            }}
                            className={`min-h-[48px] rounded-xl px-4 py-2.5 text-left text-sm font-bold transition-colors ${
                              picked && rightOpt
                                ? 'border-2 border-[#16A34A] bg-[#ECFDF3] text-[#14532D]'
                                : selected && !rightOpt
                                  ? 'border-2 border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                                  : 'tile-tactile text-[#172033]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    {picked && (
                      <p
                        className={`text-xs font-semibold ${
                          isCorrect ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {isCorrect ? 'Correct (+20 XP) · ' : 'Review (+5 XP) · '}
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* WRITING STUDIO (Kanji Tracing + Guided Composition) */}
      {category === 'writing' ? (
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWritingSubMode('kanji_trace')}
              className={`min-h-[40px] rounded-xl px-4 py-2 font-display text-xs font-bold transition-colors ${
                writingSubMode === 'kanji_trace'
                  ? 'bg-[#172033] text-white'
                  : 'border border-[#DCE4F0] bg-white text-[#475569] hover:text-[#172033]'
              }`}
            >
              Kanji Stroke-Order Tracing ({filteredKanji.length})
            </button>
            <button
              type="button"
              onClick={() => setWritingSubMode('composition')}
              className={`min-h-[40px] rounded-xl px-4 py-2 font-display text-xs font-bold transition-colors ${
                writingSubMode === 'composition'
                  ? 'bg-[#172033] text-white'
                  : 'border border-[#DCE4F0] bg-white text-[#475569] hover:text-[#172033]'
              }`}
            >
              Guided Composition · Messages, Paragraphs &amp; Diaries ({filteredWritingPrompts.length})
            </button>
          </div>

          {writingSubMode === 'kanji_trace' ? (
            <div className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  Select any N5, N4, or N3 Kanji to trace stroke-by-stroke
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {filteredKanji.map((k) => {
                    const active = selectedKanji.id === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setSelectedKanji(k)}
                        className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl border-2 font-sans transition-colors ${
                          active
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[#DCE4F0] bg-[#F8FAFD] text-[#172033] hover:border-[#94A3B8]'
                        }`}
                        title={`${k.character} — ${k.meaning} (${k.track})`}
                      >
                        <span className="text-xl font-bold leading-none">
                          {k.character}
                        </span>
                        <span className="mt-0.5 text-[9px] font-bold text-[#64748B]">
                          {k.track}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <StrokeTracingPad
                character={selectedKanji.character}
                readingLabel={`${selectedKanji.onyomi.join('・') || '—'} / ${selectedKanji.kunyomi.join('・') || '—'}`}
                meaningLabel={`${selectedKanji.meaning} (${selectedKanji.track})`}
                strokeCount={selectedKanji.strokes}
                strokeSteps={selectedKanji.strokeSteps}
                audioText={selectedKanji.audioText}
                onCompletePractice={() => onRecordSkillAttempt('writing', true, 10)}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {availableWritingStages.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-bold text-[#64748B]">Stage:</span>
                  {(['All', ...availableWritingStages] as const).map((st) => {
                    const active = writingStageFilter === st;
                    const label =
                      st === 'All'
                        ? `All Stages (${filteredWritingPrompts.length})`
                        : `Stage ${st} (${filteredWritingPrompts.filter((p) => p.stage === st).length})`;
                    return (
                      <button
                        key={String(st)}
                        type="button"
                        onClick={() => setWritingStageFilter(st)}
                        className={`min-h-[34px] rounded-xl px-3 py-1.5 font-display text-xs font-bold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#DCE4F0] bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visibleWritingPrompts.map((wp) => {
                  const active = wp.id === activeWritingPrompt.id;
                  const done = completedPromptIds.includes(wp.id);
                  const hasDraft = (draftsByPromptId[wp.id] ?? '').trim().length > 0;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        flushPendingDraft();
                        setWritingPromptId(wp.id);
                        setShowModelAnswer(false);
                      }}
                      className={`rounded-2xl border-2 p-4 text-left transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-[#EFF6FF]'
                          : 'border-[#DCE4F0] bg-white hover:border-[#94A3B8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold capitalize text-[#2563EB]">
                          {wp.stage ? `Stage ${wp.stage} · ` : ''}
                          {wp.track} · {wp.kind}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {hasDraft && !done && (
                            <span className="rounded-md bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                              Draft
                            </span>
                          )}
                          {done && (
                            <CheckCircle2
                              className="h-4 w-4 text-[#16A34A]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                      <p className="mt-1 font-display text-sm font-extrabold text-[#172033]">
                        {wp.title}
                      </p>
                      <p className="mt-0.5 font-sans text-xs text-[#64748B]">
                        {wp.japaneseTitle}
                        {wp.stageLabel ? ` · ${wp.stageLabel}` : ''}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8 space-y-5">
                <div>
                  <p className="text-xs font-bold capitalize text-[#2563EB]">
                    {activeWritingPrompt.stage && activeWritingPrompt.stageLabel
                      ? `Stage ${activeWritingPrompt.stage}: ${activeWritingPrompt.stageLabel} · `
                      : ''}
                    {activeWritingPrompt.track} Guided {activeWritingPrompt.kind} ·{' '}
                    {activeWritingPrompt.japaneseTitle}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033]">
                    {activeWritingPrompt.title}
                  </h2>
                  {activeWritingPrompt.audience && (
                    <p className="mt-1 text-xs font-semibold text-[#64748B]">
                      Audience: {activeWritingPrompt.audience}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {activeWritingPrompt.scenario}
                  </p>
                  {activeWritingPrompt.learningObjective && (
                    <p className="mt-2 text-xs font-medium text-[#1D4ED8]">
                      <strong>Objective:</strong> {activeWritingPrompt.learningObjective}
                    </p>
                  )}
                  {activeWritingPrompt.instructions && (
                    <p className="mt-1 text-xs text-[#64748B]">
                      <strong>Guidance:</strong> {activeWritingPrompt.instructions}
                    </p>
                  )}
                </div>

                {/* Target Patterns */}
                <div className="flex flex-wrap gap-2">
                  {activeWritingPrompt.targetPatterns.map((pat, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 font-sans text-xs font-bold text-[#1D4ED8]"
                    >
                      Target: {pat}
                    </span>
                  ))}
                </div>

                {/* Useful Vocabulary Helper */}
                {activeWritingPrompt.usefulVocabulary &&
                  activeWritingPrompt.usefulVocabulary.length > 0 && (
                    <div className="rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-3.5 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Useful Vocabulary (tap a word to insert into your draft)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeWritingPrompt.usefulVocabulary.map((vocab, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              updateCompositionText((prev) => `${prev}${vocab.japanese}`)
                            }
                            className="rounded-lg border border-[#DCE4F0] bg-white px-2.5 py-1 text-xs font-medium text-[#172033] hover:border-[#2563EB] hover:text-[#1D4ED8]"
                          >
                            <strong className="font-sans">{vocab.japanese}</strong>{' '}
                            <span className="text-[#2563EB]">({vocab.reading})</span> ·{' '}
                            <span className="text-[#64748B]">{vocab.english}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Expression Level Notes */}
                {activeWritingPrompt.expressionNotes &&
                  activeWritingPrompt.expressionNotes.length > 0 && (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Key Expression Notes (Core N5 vs. Beginner Extension)
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {activeWritingPrompt.expressionNotes.map((en, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs space-y-0.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="font-sans font-bold text-[#172033]">
                                {en.expression}
                                {en.reading ? (
                                  <span className="ml-1 font-normal text-[#64748B]">
                                    ({en.reading})
                                  </span>
                                ) : null}
                              </span>
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                                  en.level === 'Core N5'
                                    ? 'bg-[#DCFCE7] text-[#15803D]'
                                    : en.level === 'Beginner Extension'
                                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                      : 'bg-[#FEF3C7] text-[#B45309]'
                                }`}
                              >
                                {en.level}
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug text-[#475569]">
                              {en.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Writing Input & Live Keyword Check */}
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="koto-writing-input"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        Compose in Japanese (Hiragana, Katakana, or Kanji)
                      </label>
                      <span className="text-[11px] text-[#64748B]">
                        Tip: Use your Japanese IME or insert punctuation below
                      </span>
                    </div>
                    <textarea
                      id="koto-writing-input"
                      rows={5}
                      value={compositionText}
                      onChange={(e) => updateCompositionText(e.target.value)}
                      placeholder="ここに日本語で書いてみましょう..."
                      aria-describedby="koto-writing-feedback"
                      aria-invalid={
                        compositionText.trim().length > 0 && !writingValidation.valid
                      }
                      className="w-full rounded-2xl border-2 border-[#DCE4F0] bg-[#F8FAFD] p-4 font-sans text-base text-[#172033] outline-none focus-visible:border-[#2563EB] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/25"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[#64748B]">
                        Punctuation:
                      </span>
                      {['。', '、', '？', '！', '「', '」', 'ー', 'っ'].map((mark) => (
                        <button
                          key={mark}
                          type="button"
                          aria-label={`Insert Japanese punctuation ${mark}`}
                          onClick={() =>
                            updateCompositionText((prev) => `${prev}${mark}`)
                          }
                          className="min-h-[36px] min-w-[36px] rounded-md border border-[#DCE4F0] bg-white px-2.5 py-1 font-sans text-sm font-bold text-[#172033] hover:border-[#2563EB]"
                        >
                          {mark}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                      <div className="flex items-center gap-3">
                        <span>{compositionText.trim().length} characters written</span>
                        {compositionText.length > 0 && (
                          <button
                            type="button"
                            onClick={() => updateCompositionText('')}
                            className="font-bold text-[#64748B] underline hover:text-[#172033]"
                          >
                            Clear draft
                          </button>
                        )}
                      </div>
                      <span>
                        Key forms included: {matchedKeywordCount} /{' '}
                        {keywordMatches.length}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Interactive Self-Check
                    </p>
                    <ul className="space-y-2 text-xs text-[#334155]">
                      {activeWritingPrompt.checklist.map((item, i) => {
                        const checkKey = `${activeWritingPrompt.id}-${i}`;
                        const isChecked = Boolean(checkedChecklistItems[checkKey]);
                        return (
                          <li key={checkKey}>
                            <label className="flex cursor-pointer items-start gap-2">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const nextChecked = e.target.checked;
                                  if (onToggleWritingChecklist) {
                                    onToggleWritingChecklist(checkKey, nextChecked);
                                  } else {
                                    setLocalChecklistItems((prev) => ({
                                      ...prev,
                                      [checkKey]: nextChecked,
                                    }));
                                  }
                                }}
                                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                              />
                              <span className={isChecked ? 'line-through text-[#64748B]' : ''}>
                                {item}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="border-t border-[#E2E8F0] pt-3">
                      <p className="text-[11px] font-bold text-[#475569]">
                        Deterministic expression cues (not AI or full grammar grading):
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {keywordMatches.map((km) => (
                          <span
                            key={km.keyword}
                            title={km.note}
                            className={`rounded-lg px-2.5 py-1 font-sans text-xs font-bold ${
                              km.present
                                ? km.matchKind === 'alternative'
                                  ? 'bg-[#DBEAFE] text-[#1E40AF]'
                                  : 'bg-[#DCFCE7] text-[#15803D]'
                                : 'bg-white border border-[#DCE4F0] text-[#475569]'
                            }`}
                          >
                            {km.present
                              ? km.matchKind === 'alternative' && km.matchedForm && km.matchedForm !== km.keyword
                                ? `✓ ${km.keyword} (${km.matchedForm})`
                                : `✓ ${km.keyword}`
                              : km.keyword}
                          </span>
                        ))}
                      </div>
                      {writingEvaluation.hasAmbiguousCue && (
                        <p className="mt-2 text-[11px] leading-snug text-[#475569]">
                          Includes particle cue(s) checked with boundary rules — compare with the model sentence for exact grammar.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions & Model Answer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2F9] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer((v) => !v)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-4 py-2 text-xs font-bold text-[#172033] hover:border-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    {showModelAnswer ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {showModelAnswer ? 'Hide Model Japanese' : 'Compare with Model Japanese'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      !writingValidation.valid ||
                      completedPromptIds.includes(activeWritingPrompt.id)
                    }
                    onClick={() => {
                      if (
                        !writingValidation.valid ||
                        completedPromptIds.includes(activeWritingPrompt.id)
                      ) {
                        return;
                      }
                      flushPendingDraft();
                      playFeedbackTone('celebrate');
                      if (onCompleteWriting) {
                        onCompleteWriting(activeWritingPrompt.id, 25);
                      } else {
                        setLocalCompletedPromptIds((prev) => [
                          ...prev,
                          activeWritingPrompt.id,
                        ]);
                        onRecordSkillAttempt('writing', true, 25);
                      }
                    }}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 font-display text-xs font-bold whitespace-nowrap ${
                      completedPromptIds.includes(activeWritingPrompt.id)
                        ? 'border-2 border-[#86EFAC] bg-[#ECFDF3] text-[#15803D]'
                        : writingValidation.valid
                          ? 'btn-tactile-matcha'
                          : 'bg-[#E2E8F0] text-[#475569] cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {completedPromptIds.includes(activeWritingPrompt.id)
                        ? 'Entry Logged (+25 XP)'
                        : 'Log Writing Entry (+25 XP)'}
                    </span>
                  </button>
                </div>
                <p
                  id="koto-writing-feedback"
                  role="status"
                  aria-live="polite"
                  className={`text-xs leading-relaxed ${
                    !completedPromptIds.includes(activeWritingPrompt.id) &&
                    compositionText.trim().length > 0 &&
                    !writingValidation.valid
                      ? 'font-semibold text-[#B45309]'
                      : writingEvaluation.status === 'expected_present' ||
                          writingEvaluation.status === 'alternative_match'
                        ? 'font-semibold text-[#15803D]'
                        : 'text-[#475569]'
                  }`}
                >
                  {completedPromptIds.includes(activeWritingPrompt.id)
                    ? 'Entry completed and saved automatically with your drafts and checklist.'
                    : !writingValidation.valid
                      ? writingValidation.reason
                      : `${writingEvaluation.headline}. ${writingEvaluation.detail}`}
                </p>

                {showModelAnswer && (
                  <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#1D4ED8]">
                        Natural Model Response
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {activeWritingPrompt.modelFurigana && (
                          <button
                            type="button"
                            onClick={() => setShowWritingModelKana((v) => !v)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                              showWritingModelKana
                                ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1D4ED8]'
                                : 'border-[#BFDBFE] bg-white text-[#475569]'
                            }`}
                          >
                            {showWritingModelKana ? 'Hide Kana' : 'Show Kana'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            speakJapanese(activeWritingPrompt.modelJapanese)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#BFDBFE] px-2.5 py-1 text-xs font-bold text-[#1D4ED8]"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Hear Model
                        </button>
                      </div>
                    </div>
                    {showWritingModelKana && activeWritingPrompt.modelFurigana && (
                      <p className="font-sans text-xs font-medium leading-relaxed text-[#2563EB]">
                        {activeWritingPrompt.modelFurigana}
                      </p>
                    )}
                    <p className="font-sans text-base font-bold text-[#172033]">
                      {activeWritingPrompt.modelJapanese}
                    </p>
                    <p className="font-mono text-xs text-[#64748B]">
                      {activeWritingPrompt.modelRomaji}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {activeWritingPrompt.modelEnglish}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      ) : null}

      {/* ACTIVE DRILL CARD (Vocabulary / Grammar / Kanji / Sentence) */}
      {isDrillCategory && !showStudyGuide ? (
        <AnimatePresence mode="wait">
          {sessionDone ? (
            <motion.section
              key="done"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING_SNAPPY}
              className="rounded-3xl border-2 border-[#86EFAC] bg-white p-8 text-center"
            >
              <div className="mx-auto flex max-w-md flex-col items-center">
                <CompanionAvatar
                  characterId="mochi"
                  mood="celebrating"
                  size="lg"
                />
                <p className="mt-4 text-xs font-bold text-[#16A34A]">
                  Practice Complete · {activeMeta.label} ({trackFilter})
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                  You earned +{sessionXp} XP!
                </h2>
                <p className="mt-2 text-sm text-[#475569]">
                  Your {activeMeta.label.toLowerCase()} mastery score has been updated automatically.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => resetDrillState()}
                    className="btn-tactile-indigo inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Practice Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = CATEGORIES.findIndex((c) => c.id === category);
                      const next = CATEGORIES[(idx + 1) % CATEGORIES.length];
                      handleSwitchCategory(next.id);
                    }}
                    className="btn-tactile-torii inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <span>Try Next Studio</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.section>
          ) : current ? (
            <motion.section
              key={`${category}-${trackFilter}-${current.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
            >
              {/* Header + Progress */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">
                    {activeMeta.label} ({activeMeta.japanese}) · {current.track} · Exercise{' '}
                    {index + 1} of {questions.length}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033] sm:text-2xl">
                    {current.prompt}
                  </h2>
                </div>
                <CompanionAvatar
                  characterId={
                    category === 'grammar' || category === 'sentence'
                      ? 'ren'
                      : 'mochi'
                  }
                  mood={
                    feedback
                      ? feedback.correct
                        ? 'celebrating'
                        : 'encouraging'
                      : 'explaining'
                  }
                  size="md"
                />
              </div>

              <div className="mt-4">
                <AnimatedProgressBar
                  value={index + (feedback?.correct ? 1 : 0)}
                  max={questions.length}
                  heightClass="h-2"
                  colorClass="bg-[#2563EB]"
                  label={`${activeMeta.label} progress`}
                />
              </div>

              {/* Kanji Spotlight Showcase */}
              {current.kanjiMeta ? (
                <div className="mt-6 grid items-center gap-5 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 sm:grid-cols-12">
                  <div className="flex h-32 items-center justify-center rounded-2xl border-2 border-[#BFDBFE] bg-white sm:col-span-4">
                    <span className="font-sans text-7xl font-bold text-[#172033]">
                      {current.kanjiMeta.character}
                    </span>
                  </div>
                  <div className="space-y-2 sm:col-span-8">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[#475569]">
                      <span>
                        <strong className="text-[#172033]">On’yomi:</strong>{' '}
                        {current.kanjiMeta.onyomi}
                      </span>
                      <span>
                        <strong className="text-[#172033]">Kun’yomi:</strong>{' '}
                        {current.kanjiMeta.kunyomi}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#475569]">
                      <strong className="text-[#172033]">Visual clue: </strong>
                      {current.kanjiMeta.radicalHint}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {current.audioText ? (
                        <button
                          type="button"
                          onClick={() => speakJapanese(current.audioText!)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3 py-1.5 text-xs font-bold text-[#2563EB] hover:bg-[#EFF6FF]"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                          <span>Hear reading</span>
                        </button>
                      ) : null}
                      {(() => {
                        const matched = ALL_KANJI.find(
                          (k) => k.character === current.kanjiMeta?.character
                        );
                        return matched ? (
                          <button
                            type="button"
                            onClick={() => handleJumpToKanjiTrace(matched)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#86EFAC] bg-[#ECFDF3] px-3 py-1.5 text-xs font-bold text-[#15803D] hover:bg-[#DCFCE7]"
                          >
                            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Practice Stroke Order</span>
                          </button>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              ) : current.japaneseCue || current.audioText ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-4 sm:p-5">
                  <div>
                    {current.japaneseCue ? (
                      <p className="font-sans text-2xl font-bold text-[#172033]">
                        {current.japaneseCue}
                      </p>
                    ) : (
                      <p className="text-sm font-medium text-[#475569]">
                        {activeMeta.description}
                      </p>
                    )}
                    {current.romajiHint ? (
                      <p className="mt-1 font-mono text-xs text-[#64748B]">
                        {current.romajiHint}
                      </p>
                    ) : null}
                  </div>
                  {current.audioText ? (
                    <button
                      type="button"
                      onClick={() => speakJapanese(current.audioText!)}
                      className="btn-tactile-indigo inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Play Audio</span>
                    </button>
                  ) : null}
                </div>
              ) : null}

              {/* Interactive Choice or Sentence Builder */}
              {current.kind === 'sentence' ? (
                <div className="mt-6 space-y-4">
                  <div className="min-h-[72px] rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFD] p-3.5">
                    {builtTiles.length === 0 ? (
                      <p className="py-2 text-sm text-[#64748B]">
                        Click tiles below in Japanese word order...
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {builtTiles.map((tileIdx, pos) => (
                          <button
                            key={`${tileIdx}-${pos}`}
                            type="button"
                            onClick={() => handleToggleTile(tileIdx)}
                            className="min-h-[44px] rounded-xl border-2 border-[#2563EB] bg-[#EFF6FF] px-4 py-2 font-sans text-base font-bold text-[#1D4ED8]"
                          >
                            {(current.wordTiles ?? [])[tileIdx]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {(current.wordTiles ?? []).map((tile, idx) => {
                      const used = builtTiles.includes(idx);
                      return (
                        <button
                          key={`${tile}-${idx}`}
                          type="button"
                          disabled={used || feedback?.correct === true}
                          onClick={() => handleToggleTile(idx)}
                          className={`min-h-[46px] rounded-xl px-4 py-2.5 font-sans text-base font-bold ${
                            used
                              ? 'border-2 border-[#E2E8F0] bg-[#EDF2F9] text-[#94A3B8]'
                              : 'tile-tactile text-[#172033]'
                          }`}
                        >
                          {tile}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {orderedCurrentOptions.map((opt) => {
                    const isSelected = selectedId === opt.id;
                    const showCorrect =
                      feedback?.correct && opt.id === current.correctOptionId;
                    const showWrong = feedback && !feedback.correct && isSelected;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={feedback?.correct === true}
                        onClick={() => {
                          playFeedbackTone('tap');
                          setSelectedId(opt.id);
                          setFeedback(null);
                        }}
                        className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl px-5 py-3.5 text-left ${
                          showCorrect
                            ? 'border-2 border-[#16A34A] border-b-4 bg-[#ECFDF3] text-[#14532D]'
                            : showWrong
                              ? 'border-2 border-[#D97706] border-b-4 bg-[#FFFBEB] text-[#92400E]'
                              : isSelected
                                ? 'border-2 border-[#2563EB] border-b-4 bg-[#EFF6FF] text-[#1E3A8A]'
                                : 'tile-tactile text-[#172033]'
                        }`}
                      >
                        <span className="font-sans text-lg font-bold">
                          {opt.label}
                        </span>
                        {opt.sublabel ? (
                          <span className="text-xs font-medium text-[#64748B]">
                            {opt.sublabel}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Feedback Banner */}
              {feedback ? (
                <div
                  role="status"
                  className={`mt-6 rounded-2xl border-2 p-4 ${
                    feedback.correct
                      ? 'border-[#86EFAC] bg-[#ECFDF3] text-[#14532D]'
                      : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {feedback.correct ? (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-display text-sm font-extrabold">
                        {feedback.correct
                          ? `+${current.xpReward} XP · `
                          : 'Try Again · '}
                        {feedback.message}
                      </p>
                      <p className="mt-1 text-sm">{feedback.detail}</p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="mt-7 flex items-center justify-between border-t border-[#EDF2F9] pt-5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] tabular-nums">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  +{current.xpReward} XP per prompt
                </span>

                {feedback?.correct ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-tactile-matcha inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <span>
                      {index + 1 < questions.length
                        ? 'Next Exercise'
                        : 'Finish Set'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={handleCheck}
                    className={`inline-flex min-h-[44px] items-center rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap ${
                      canCheck
                        ? 'btn-tactile-torii'
                        : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                    }`}
                  >
                    {feedback ? 'Try Again' : 'Check Answer'}
                  </button>
                )}
              </div>
            </motion.section>
          ) : (
            <section className="rounded-3xl border border-[#DCE4F0] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#64748B]">
                No drills match this level filter. Try selecting All levels.
              </p>
            </section>
          )}
        </AnimatePresence>
      ) : null}
    </div>
  );
};
