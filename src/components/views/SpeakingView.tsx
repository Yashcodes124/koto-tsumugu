import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  MessageCircle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { JlptTrack, LearnerProgress } from '../../types/adventure';
import type { ListeningDifficulty, SkillDomain } from '../../types/curriculum';
import { CHARACTERS } from '../../data/characters';
import {
  PITCH_ACCENT_WORDS,
  SPEAKING_SCENARIOS,
} from '../../data/speakingData';
import { LISTENING_DIALOGUES } from '../../data/listening';
import { buildPitchContour } from '../../utils/studyLogic';
import { orderOptionsDeterministically } from '../../utils/optionOrder';
import { playFeedbackTone, speakJapanese, stopJapaneseSpeech } from '../../utils/audio';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../ui/AdventureMotion';
import { SupplementaryResourcesBar } from '../library/SupplementaryResourcesBar';

interface SpeakingViewProps {
  progress?: LearnerProgress;
  onCompleteSpeaking: (xp: number, scenarioId?: string) => void;
  onRecordSkillAttempt: (
    domain: SkillDomain,
    isCorrect: boolean,
    xpDelta?: number
  ) => void;
  onRecordListeningAnswer?: (
    clipId: string,
    optionId: string,
    isCorrect: boolean,
    xpDelta?: number
  ) => void;
}

type SpeakingMode = 'conversations' | 'pronunciation' | 'listening';
type LevelFilter = 'All' | JlptTrack;

const LEVEL_FILTERS: LevelFilter[] = ['All', 'Foundation', 'N5', 'N4', 'N3'];

export const SpeakingView: React.FC<SpeakingViewProps> = ({
  progress,
  onCompleteSpeaking,
  onRecordSkillAttempt,
  onRecordListeningAnswer,
}) => {
  const [mode, setMode] = useState<SpeakingMode>('conversations');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');

  // Conversations state
  const [scenarioId, setScenarioId] = useState<string>(SPEAKING_SCENARIOS[0].id);
  const [turnIdx, setTurnIdx] = useState(0);
  const [choiceFeedback, setChoiceFeedback] = useState<{
    isNatural: boolean;
    feedback: string;
    chosenJapanese: string;
  } | null>(null);
  const [scenarioDone, setScenarioDone] = useState(false);
  const [scenarioAwardedXp, setScenarioAwardedXp] = useState(true);
  const [scoredTurnKeys, setScoredTurnKeys] = useState<Record<string, boolean>>({});
  const completedScenarioIds = useMemo(
    () => new Set(progress?.skillMastery?.speakingCompletedIds ?? []),
    [progress?.skillMastery?.speakingCompletedIds]
  );

  // Pronunciation state
  const [pitchIdx, setPitchIdx] = useState(0);
  const [practicedPitchIds, setPracticedPitchIds] = useState<string[]>([]);

  // Listening state
  const [listenIdx, setListenIdx] = useState(0);
  const [localListenAnswers, setLocalListenAnswers] = useState<Record<string, string>>({});
  const listenAnswers = progress?.skillMastery?.listeningAnswers ?? localListenAnswers;
  const [listenRevealedById, setListenRevealedById] = useState<Record<string, boolean>>({});
  const [listenPracticeMode, setListenPracticeMode] = useState<'challenge' | 'study'>('challenge');
  const [listenTierFilter, setListenTierFilter] = useState<'All' | ListeningDifficulty>('All');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useEffect(() => {
    return () => {
      stopJapaneseSpeech();
    };
  }, []);

  const filteredScenarios = useMemo(() => {
    if (levelFilter === 'All') return SPEAKING_SCENARIOS;
    return SPEAKING_SCENARIOS.filter((s) => s.level === levelFilter);
  }, [levelFilter]);

  const scenario =
    filteredScenarios.find((s) => s.id === scenarioId) ??
    filteredScenarios[0] ??
    SPEAKING_SCENARIOS[0];
  const turn = scenario.turns[turnIdx];
  const partner = CHARACTERS[scenario.partner];
  const orderedTurnChoices = useMemo(
    () =>
      turn
        ? orderOptionsDeterministically(
            turn.choices,
            `${scenario.id}:${turn.id}`
          )
        : [],
    [scenario.id, turn]
  );

  const baseFilteredListening = useMemo(() => {
    const byTrack =
      levelFilter === 'All'
        ? LISTENING_DIALOGUES
        : LISTENING_DIALOGUES.filter((d) => d.track === levelFilter);
    const tierOrder: Record<ListeningDifficulty, number> = {
      Beginner: 0,
      Core: 1,
      Challenge: 2,
    };
    return [...byTrack].sort((a, b) => {
      if (levelFilter === 'N5' && a.difficulty && b.difficulty) {
        return tierOrder[a.difficulty] - tierOrder[b.difficulty];
      }
      return 0;
    });
  }, [levelFilter]);

  const hasTierTags = useMemo(
    () => baseFilteredListening.some((d) => Boolean(d.difficulty)),
    [baseFilteredListening]
  );

  const filteredListening = useMemo(() => {
    if (listenTierFilter === 'All' || !hasTierTags) return baseFilteredListening;
    const matches = baseFilteredListening.filter((d) => d.difficulty === listenTierFilter);
    return matches.length > 0 ? matches : baseFilteredListening;
  }, [baseFilteredListening, listenTierFilter, hasTierTags]);

  const safeListenIdx = listenIdx % Math.max(1, filteredListening.length);
  const listenDialogue =
    filteredListening[safeListenIdx] ?? LISTENING_DIALOGUES[0];
  const orderedListeningOptions = useMemo(
    () =>
      orderOptionsDeterministically(
        listenDialogue.options,
        `listening:${listenDialogue.id}`
      ),
    [listenDialogue.id, listenDialogue.options]
  );
  const listenSelected = listenAnswers[listenDialogue.id] ?? null;
  const listenRevealed =
    listenPracticeMode === 'study' ||
    Boolean(listenSelected) ||
    Boolean(listenRevealedById[listenDialogue.id]);

  const pitchWord = PITCH_ACCENT_WORDS[pitchIdx] ?? PITCH_ACCENT_WORDS[0];
  const pitchContour = buildPitchContour(
    pitchWord.morae,
    pitchWord.dropIndex,
    64,
    22,
    62,
    34
  );
  const pitchSvgWidth = 68 + pitchWord.morae.length * 64;

  const handlePlayListeningClip = (slow: boolean) => {
    speakJapanese(listenDialogue.audioText, {
      slow,
      onStart: () => setIsAudioPlaying(true),
      onEnd: () => setIsAudioPlaying(false),
    });
  };

  const handleSelectScenario = (nextId: string) => {
    stopJapaneseSpeech();
    setIsAudioPlaying(false);
    setScenarioId(nextId);
    setTurnIdx(0);
    setChoiceFeedback(null);
    setScenarioDone(false);
    setScoredTurnKeys((prev) => {
      const next = { ...prev };
      const prefix = `${nextId}:`;
      for (const k of Object.keys(next)) {
        if (k.startsWith(prefix)) delete next[k];
      }
      return next;
    });
  };

  const handleSelectFilter = (nextLevel: LevelFilter) => {
    stopJapaneseSpeech();
    setIsAudioPlaying(false);
    setLevelFilter(nextLevel);
    setTurnIdx(0);
    setChoiceFeedback(null);
    setScenarioDone(false);
    setListenIdx(0);
    setListenTierFilter('All');
  };

  const handleSelectListeningAnswer = (clipId: string, optionId: string, isRight: boolean) => {
    if (listenAnswers[clipId]) return;
    const xpDelta = isRight ? 15 : 5;
    if (onRecordListeningAnswer) {
      onRecordListeningAnswer(clipId, optionId, isRight, xpDelta);
    } else {
      setLocalListenAnswers((prev) => ({ ...prev, [clipId]: optionId }));
      onRecordSkillAttempt('listening', isRight, xpDelta);
    }
    setListenRevealedById((prev) => ({ ...prev, [clipId]: true }));
    playFeedbackTone(isRight ? 'correct' : 'encourage');
  };

  const handleChooseReply = (choiceId: string) => {
    if (!turn || choiceFeedback?.isNatural) return;
    const picked = turn.choices.find((c) => c.id === choiceId);
    if (!picked) return;
    speakJapanese(picked.japanese);
    const turnKey = `${scenario.id}:${turn.id}`;
    // Score only the first attempt per turn so retries/repeated clicks cannot inflate Speaking stats
    if (!scoredTurnKeys[turnKey]) {
      setScoredTurnKeys((prev) => ({ ...prev, [turnKey]: true }));
      onRecordSkillAttempt('speaking', picked.isNatural, 0);
    }
    if (picked.isNatural) {
      playFeedbackTone('correct');
    } else {
      playFeedbackTone('encourage');
    }
    setChoiceFeedback({
      isNatural: picked.isNatural,
      feedback: picked.feedback,
      chosenJapanese: picked.japanese,
    });
  };

  const handleNextTurn = () => {
    if (turnIdx + 1 < scenario.turns.length) {
      setTurnIdx((t) => t + 1);
      setChoiceFeedback(null);
    } else {
      const alreadyDone = completedScenarioIds.has(scenario.id);
      setScenarioAwardedXp(!alreadyDone);
      setScenarioDone(true);
      onCompleteSpeaking(35, scenario.id);
      playFeedbackTone('celebrate');
    }
  };

  const handlePracticePitch = (slow: boolean) => {
    speakJapanese(pitchWord.japanese, { slow });
    if (!practicedPitchIds.includes(pitchWord.id)) {
      setPracticedPitchIds((prev) => [...prev, pitchWord.id]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#16A34A]">
          Practical Everyday Communication · Distinct from JLPT Exams
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
          Speaking &amp; Listening Studio
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Practice real-life dialogues across {SPEAKING_SCENARIOS.length} daily, university, travel, and workplace scenarios plus {LISTENING_DIALOGUES.length} graded audio dialogues.
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Speaking practice modes"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#DCE4F0] bg-white p-2"
      >
        {(
          [
            {
              id: 'conversations',
              label: `Conversations (${SPEAKING_SCENARIOS.length})`,
              icon: MessageCircle,
            },
            {
              id: 'pronunciation',
              label: 'Pronunciation & Pitch',
              icon: Volume2,
            },
            {
              id: 'listening',
              label: `Listening Lab (${LISTENING_DIALOGUES.length})`,
              icon: Headphones,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                stopJapaneseSpeech();
                setIsAudioPlaying(false);
                setMode(tab.id);
              }}
              className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#16A34A] text-white shadow-sm'
                  : 'text-[#475569] hover:bg-[#F6F8FC] hover:text-[#172033]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Track Filter for Conversations & Listening */}
      {mode !== 'pronunciation' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-[#64748B]">Level:</span>
          {LEVEL_FILTERS.map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => handleSelectFilter(lvl)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#172033] text-white'
                    : 'border border-[#DCE4F0] bg-white text-[#475569] hover:border-[#16A34A] hover:text-[#15803D]'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        {mode === 'conversations' ? (
          <motion.section
            key="conversations"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="space-y-5"
          >
            {/* Scenario Picker */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredScenarios.map((sc) => {
                const active = sc.id === scenario.id;
                const isDone = completedScenarioIds.has(sc.id);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(sc.id)}
                    className={`flex w-full min-w-0 items-center gap-3.5 rounded-2xl border-2 p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#16A34A] bg-[#ECFDF3]'
                        : isDone
                          ? 'border-[#BBF7D0] bg-[#F8FEF9] hover:border-[#16A34A]'
                          : 'border-[#DCE4F0] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <CompanionAvatar
                      characterId={sc.partner}
                      mood="happy"
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-[#64748B]">
                          {sc.level} · {sc.japaneseTitle}
                        </p>
                        {isDone ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#16A34A]"
                            aria-label="Completed"
                          />
                        ) : null}
                      </div>
                      <p className="line-clamp-2 font-display text-sm font-bold leading-snug text-[#172033]">
                        {SPEAKING_SCENARIOS.findIndex((item) => item.id === sc.id) + 1}. {sc.title.replace(/^\d+\.\s*/, '')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Roleplay Stage */}
            <div className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8">
              {scenarioDone ? (
                <div className="mx-auto flex max-w-md flex-col items-center py-4 text-center">
                  <CompanionAvatar
                    characterId={scenario.partner}
                    mood="celebrating"
                    size="lg"
                  />
                  <p className="mt-4 text-xs font-bold text-[#16A34A]">
                    {scenarioAwardedXp
                      ? 'Conversation Complete · +35 XP'
                      : 'Replay Practice Complete · XP Already Earned'}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                    Great chat with {partner.name}!
                  </h2>
                  <p className="mt-2 text-sm text-[#475569]">
                    Say each reply out loud once more next time to build effortless speaking confidence.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectScenario(scenario.id)}
                    className="btn-tactile-matcha mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Replay Conversation</span>
                  </button>
                </div>
              ) : turn ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>
                      <strong className="text-[#172033]">{scenario.level}</strong> ·{' '}
                      {scenario.setting}
                    </span>
                    <span className="font-mono font-semibold tabular-nums shrink-0">
                      Turn {turnIdx + 1}/{scenario.turns.length}
                    </span>
                  </div>

                  {/* Partner Dialogue Bubble */}
                  <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5 sm:flex-row sm:items-center">
                    <CompanionAvatar
                      characterId={turn.speaker}
                      mood={
                        choiceFeedback
                          ? choiceFeedback.isNatural
                            ? 'celebrating'
                            : 'encouraging'
                          : 'happy'
                      }
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1D4ED8]">
                        {(CHARACTERS[turn.speaker] ?? partner).name} (
                        {(CHARACTERS[turn.speaker] ?? partner).japaneseName}) says:
                      </p>
                      <p className="mt-1 font-sans text-xl font-bold text-[#172033]">
                        {turn.japanese}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#2563EB]">
                        {turn.romaji}
                      </p>
                      <p className="mt-1 text-sm text-[#475569]">
                        {turn.english}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(turn.audioText, { slow: false })
                        }
                        className="btn-tactile-indigo inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>Listen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(turn.audioText, { slow: true })
                        }
                        className="inline-flex min-h-[42px] items-center rounded-xl border border-[#DCE4F0] bg-white px-3 py-2 text-xs font-bold text-[#475569] hover:border-[#2563EB]"
                      >
                        Slow
                      </button>
                    </div>
                  </div>

                  {/* Learner Spoken Reply Options */}
                  <div>
                    <p className="font-display text-sm font-bold text-[#172033]">
                      {turn.promptForLearner}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Tip: Say your choice aloud as you tap it to hear the model voice.
                    </p>
                    <div className={`mt-3 grid gap-3 ${orderedTurnChoices.length === 3 ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                      {orderedTurnChoices.map((ch) => {
                        const locked = Boolean(choiceFeedback?.isNatural);
                        const isPickedCorrect =
                          locked && choiceFeedback?.chosenJapanese === ch.japanese;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            disabled={locked}
                            onClick={() => handleChooseReply(ch.id)}
                            className={`flex flex-col items-start rounded-2xl p-4 text-left ${
                              isPickedCorrect
                                ? 'border-2 border-[#16A34A] border-b-4 bg-[#ECFDF3] text-[#14532D]'
                                : locked
                                  ? 'border-2 border-[#E2E8F0] bg-[#F8FAFD] opacity-65'
                                  : 'tile-tactile'
                            }`}
                          >
                            <span className="font-sans text-base font-bold text-[#172033]">
                              {ch.japanese}
                            </span>
                            <span className="mt-0.5 font-mono text-xs text-[#2563EB]">
                              {ch.romaji}
                            </span>
                            <span className="mt-1 text-xs text-[#64748B]">
                              {ch.english}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dialogue Feedback */}
                  {choiceFeedback ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={SPRING_SNAPPY}
                      role="status"
                      className={`flex flex-col justify-between gap-4 rounded-2xl border-2 p-4 sm:flex-row sm:items-center ${
                        choiceFeedback.isNatural
                          ? 'border-[#86EFAC] bg-[#ECFDF3] text-[#14532D]'
                          : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {choiceFeedback.isNatural ? (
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
                        <p className="text-sm font-medium">
                          {choiceFeedback.feedback}
                        </p>
                      </div>

                      {choiceFeedback.isNatural ? (
                        <button
                          type="button"
                          onClick={handleNextTurn}
                          className="btn-tactile-matcha inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-5 py-2 font-display text-xs font-bold whitespace-nowrap"
                        >
                          <span>
                            {turnIdx + 1 < scenario.turns.length
                              ? 'Next Line'
                              : 'Complete Chat'}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </motion.div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.section>
        ) : null}

        {mode === 'pronunciation' ? (
          <motion.section
            key="pronunciation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  Tokyo Pitch-Accent Melody · {pitchContour.patternName} (
                  {pitchContour.patternJapanese})
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                  Feel the Natural Japanese Pitch Contour
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#64748B]">
                {practicedPitchIds.length}/{PITCH_ACCENT_WORDS.length} heard
              </span>
            </div>

            {/* Word Selector */}
            <div className="mt-5 flex flex-wrap gap-2">
              {PITCH_ACCENT_WORDS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setPitchIdx(idx)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 font-sans text-sm font-bold transition-colors ${
                    idx === pitchIdx
                      ? 'bg-[#172033] text-white'
                      : 'bg-[#F8FAFD] text-[#475569] ring-1 ring-[#DCE4F0] hover:text-[#172033]'
                  }`}
                >
                  {w.japanese}{' '}
                  <span className="font-normal opacity-75">({w.english})</span>
                </button>
              ))}
            </div>

            {/* Pitch Contour Diagram */}
            <div className="mt-6 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-3xl font-bold text-[#172033]">
                    {pitchWord.japanese}
                  </p>
                  <p className="mt-1 text-sm text-[#475569]">
                    <span className="font-mono text-[#2563EB]">
                      {pitchWord.romaji}
                    </span>{' '}
                    · {pitchWord.english}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePracticePitch(false)}
                    className="btn-tactile-indigo inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Hear Normal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePracticePitch(true)}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#DCE4F0] bg-white px-4 py-2.5 font-display text-sm font-bold text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    Slow (0.7×)
                  </button>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <svg
                  viewBox={`0 0 ${pitchSvgWidth} 112`}
                  className="h-28 w-full max-w-[440px]"
                  role="img"
                  aria-label={`Pitch accent contour for ${pitchWord.japanese}: ${pitchContour.patternName}`}
                >
                  <line
                    x1="12"
                    y1="22"
                    x2={pitchSvgWidth - 12}
                    y2="22"
                    stroke="#CBD5E1"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="12"
                    y1="62"
                    x2={pitchSvgWidth - 12}
                    y2="62"
                    stroke="#CBD5E1"
                    strokeDasharray="4 4"
                  />
                  <polyline
                    points={pitchContour.polylinePoints}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pitchContour.nodes.map((node, i) => (
                    <g key={i}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.isDropMora ? 8 : 6.5}
                        fill={node.isDropMora ? '#E5484D' : '#2563EB'}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <text
                        x={node.x}
                        y="96"
                        textAnchor="middle"
                        className="fill-[#172033] text-base font-bold"
                      >
                        {node.mora}
                      </text>
                    </g>
                  ))}
                  <g>
                    <circle
                      cx={pitchContour.particleNode.x}
                      cy={pitchContour.particleNode.y}
                      r="5.5"
                      fill="#FFFFFF"
                      stroke="#64748B"
                      strokeWidth="2.5"
                    />
                    <text
                      x={pitchContour.particleNode.x}
                      y="96"
                      textAnchor="middle"
                      className="fill-[#64748B] text-sm font-medium"
                    >
                      ({pitchContour.particleNode.label})
                    </text>
                  </g>
                </svg>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                {pitchWord.tip}
              </p>
            </div>
          </motion.section>
        ) : null}

        {mode === 'listening' ? (
          <motion.section
            key={`listening-${listenDialogue.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="text-[#E5484D]">
                    {listenDialogue.track} Listening Lab · {listenDialogue.title} ({listenDialogue.setting}) · Clip{' '}
                    {safeListenIdx + 1} of {filteredListening.length}
                  </span>
                  {listenDialogue.difficulty ? (
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        listenDialogue.difficulty === 'Beginner'
                          ? 'bg-[#ECFDF3] text-[#15803D]'
                          : listenDialogue.difficulty === 'Core'
                            ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'bg-[#FFF7ED] text-[#C2410C]'
                      }`}
                    >
                      {listenDialogue.difficulty}
                    </span>
                  ) : null}
                  <span className="text-[#64748B]">
                    {listenDialogue.speakers.length}{' '}
                    {listenDialogue.speakers.length === 1 ? 'speaker' : 'speakers'}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033] sm:text-2xl">
                  {listenDialogue.question}
                </h2>
              </div>
              <CompanionAvatar characterId="mochi" mood="listening" size="md" />
            </div>

            {/* Mode Toggle & Optional Difficulty Filter */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-1">
                <button
                  type="button"
                  onClick={() => setListenPracticeMode('challenge')}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    listenPracticeMode === 'challenge'
                      ? 'bg-[#172033] text-white'
                      : 'text-[#475569] hover:text-[#172033]'
                  }`}
                >
                  Challenge Mode (Listen First)
                </button>
                <button
                  type="button"
                  onClick={() => setListenPracticeMode('study')}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                    listenPracticeMode === 'study'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:text-[#172033]'
                  }`}
                >
                  Study Mode (Script &amp; Notes)
                </button>
              </div>

              {hasTierTags ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#64748B]">Tier:</span>
                  {(['All', 'Beginner', 'Core', 'Challenge'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        stopJapaneseSpeech();
                        setIsAudioPlaying(false);
                        setListenTierFilter(tier);
                        setListenIdx(0);
                      }}
                      className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        listenTierFilter === tier
                          ? 'bg-[#E5484D] text-white'
                          : 'border border-[#DCE4F0] bg-white text-[#475569] hover:border-[#E5484D]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Clip Quick-Selector Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-bold text-[#64748B]">Clips:</span>
              {filteredListening.map((clip, i) => {
                const active = i === safeListenIdx;
                const answeredChoice = listenAnswers[clip.id];
                const answeredCorrect = answeredChoice === clip.correctOptionId;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => {
                      stopJapaneseSpeech();
                      setIsAudioPlaying(false);
                      setListenIdx(i);
                    }}
                    className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#E5484D] text-white'
                        : answeredChoice
                          ? answeredCorrect
                            ? 'border border-[#86EFAC] bg-[#ECFDF3] text-[#15803D]'
                            : 'border border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                          : 'border border-[#DCE4F0] bg-[#F8FAFD] text-[#475569] hover:border-[#E5484D]'
                    }`}
                    title={`${clip.track}${clip.difficulty ? ` · ${clip.difficulty}` : ''}: ${clip.title}`}
                  >
                    {i + 1}. {clip.title}
                    {answeredChoice ? (answeredCorrect ? ' ✓' : ' •') : ''}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5">
              <button
                type="button"
                onClick={() => handlePlayListeningClip(false)}
                className="btn-tactile-torii inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{isAudioPlaying ? 'Playing…' : 'Play Dialogue Clip'}</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayListeningClip(true)}
                className="inline-flex min-h-[46px] items-center rounded-xl border border-[#DCE4F0] bg-white px-4 py-2.5 text-sm font-bold text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Slow Playback
              </button>
              <button
                type="button"
                onClick={() => handlePlayListeningClip(false)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#DCE4F0] bg-white px-4 py-2.5 text-sm font-bold text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay</span>
              </button>
              {listenPracticeMode === 'challenge' && !listenSelected ? (
                <button
                  type="button"
                  onClick={() =>
                    setListenRevealedById((prev) => ({
                      ...prev,
                      [listenDialogue.id]: !prev[listenDialogue.id],
                    }))
                  }
                  className="ml-auto text-xs font-bold text-[#2563EB] hover:underline"
                >
                  {listenRevealed
                    ? 'Hide dialogue script'
                    : 'Show Japanese transcript'}
                </button>
              ) : null}
              <p className="w-full text-[11px] text-[#64748B]">
                Audio uses your browser’s Japanese (<span className="font-mono">ja-JP</span>) Web Speech API synthesizer rather than native studio recordings.
              </p>

              {listenRevealed ? (
                <div className="w-full space-y-2.5 border-t border-[#E2E8F0] pt-3">
                  {listenDialogue.lines.map((line, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3"
                    >
                      <p className="text-[11px] font-bold text-[#2563EB]">
                        {line.speaker}
                      </p>
                      <p className="mt-0.5 font-sans text-base font-bold text-[#172033]">
                        {line.japanese}
                      </p>
                      <p className="font-mono text-xs text-[#64748B]">
                        {line.romaji}
                      </p>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        {line.english}
                      </p>
                    </div>
                  ))}

                  {listenDialogue.expressionNotes && listenDialogue.expressionNotes.length > 0 ? (
                    <div className="rounded-xl border border-[#DCE4F0] bg-white p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#64748B]">
                        Key Expressions &amp; Level Notes
                      </p>
                      <div className="mt-2 space-y-1.5">
                        {listenDialogue.expressionNotes.map((item, idx) => (
                          <div key={idx} className="text-xs text-[#334155]">
                            <span className="font-sans font-bold text-[#172033]">
                              {item.expression}
                            </span>
                            {item.reading ? (
                              <span className="ml-1 font-sans text-[#2563EB]">
                                ({item.reading})
                              </span>
                            ) : null}
                            <span
                              className={`ml-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                item.level === 'Core N5'
                                  ? 'bg-[#ECFDF3] text-[#15803D]'
                                  : item.level === 'Beginner Extension'
                                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                    : 'bg-[#FFF7ED] text-[#C2410C]'
                              }`}
                            >
                              {item.level}
                            </span>
                            <span className="ml-1.5 text-[#475569]">— {item.note}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {orderedListeningOptions.map((opt) => {
                const picked = listenSelected === opt.id;
                const isRight = opt.id === listenDialogue.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(listenSelected)}
                    onClick={() =>
                      handleSelectListeningAnswer(
                        listenDialogue.id,
                        opt.id,
                        isRight
                      )
                    }
                    className={`min-h-[58px] rounded-2xl px-5 py-3.5 text-left font-display text-sm font-bold ${
                      listenSelected && isRight
                        ? 'border-2 border-[#16A34A] border-b-4 bg-[#ECFDF3] text-[#14532D]'
                        : picked && !isRight
                          ? 'border-2 border-[#D97706] border-b-4 bg-[#FFFBEB] text-[#92400E]'
                          : 'tile-tactile text-[#172033]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {listenSelected ? (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-4">
                <p className="text-sm font-medium text-[#172033]">
                  {listenSelected === listenDialogue.correctOptionId
                    ? `Nice ear! +15 XP · ${listenDialogue.explanation}`
                    : `Good try! +5 XP · ${listenDialogue.explanation}`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    stopJapaneseSpeech();
                    setIsAudioPlaying(false);
                    setListenIdx((i) => (i + 1) % filteredListening.length);
                  }}
                  className="btn-tactile-indigo inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 font-display text-xs font-bold whitespace-nowrap"
                >
                  <span>Next Audio Clip</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <SupplementaryResourcesBar
        domain={mode === 'listening' ? 'listening' : 'speaking'}
        heading={
          mode === 'listening'
            ? 'Optional listening practice resources'
            : 'Optional speaking & dialogue resources'
        }
        compact
      />
    </div>
  );
};
