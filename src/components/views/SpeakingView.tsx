import React, { useState } from 'react';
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
import { CHARACTERS } from '../../data/characters';
import {
  LISTENING_PROMPTS,
  PITCH_ACCENT_WORDS,
  SPEAKING_SCENARIOS,
} from '../../data/speakingData';
import { buildPitchContour } from '../../utils/studyLogic';
import { playFeedbackTone, speakJapanese } from '../../utils/audio';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../ui/AdventureMotion';

interface SpeakingViewProps {
  onCompleteSpeaking: (xp: number) => void;
}

type SpeakingMode = 'conversations' | 'pronunciation' | 'listening';

export const SpeakingView: React.FC<SpeakingViewProps> = ({
  onCompleteSpeaking,
}) => {
  const [mode, setMode] = useState<SpeakingMode>('conversations');

  // Conversations state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [turnIdx, setTurnIdx] = useState(0);
  const [choiceFeedback, setChoiceFeedback] = useState<{
    isNatural: boolean;
    feedback: string;
    chosenJapanese: string;
  } | null>(null);
  const [scenarioDone, setScenarioDone] = useState(false);

  // Pronunciation state
  const [pitchIdx, setPitchIdx] = useState(0);
  const [practicedPitchIds, setPracticedPitchIds] = useState<string[]>([]);

  // Listening state
  const [listenIdx, setListenIdx] = useState(0);
  const [listenSelected, setListenSelected] = useState<string | null>(null);
  const [listenRevealed, setListenRevealed] = useState(false);

  const scenario = SPEAKING_SCENARIOS[scenarioIdx] ?? SPEAKING_SCENARIOS[0];
  const turn = scenario.turns[turnIdx];
  const partner = CHARACTERS[scenario.partner];

  const pitchWord = PITCH_ACCENT_WORDS[pitchIdx] ?? PITCH_ACCENT_WORDS[0];
  const pitchContour = buildPitchContour(pitchWord.morae, pitchWord.dropIndex, 64, 22, 62, 34);
  const pitchSvgWidth = 68 + pitchWord.morae.length * 64;

  const listenPrompt = LISTENING_PROMPTS[listenIdx] ?? LISTENING_PROMPTS[0];

  const handleSelectScenario = (nextIdx: number) => {
    setScenarioIdx(nextIdx);
    setTurnIdx(0);
    setChoiceFeedback(null);
    setScenarioDone(false);
  };

  const handleChooseReply = (choiceId: string) => {
    if (!turn) return;
    const picked = turn.choices.find((c) => c.id === choiceId);
    if (!picked) return;
    speakJapanese(picked.japanese);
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
      setScenarioDone(true);
      onCompleteSpeaking(35);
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
          Voice, Rhythm &amp; Listening
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
          Speaking Studio
        </h1>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Speaking practice modes"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#DCE4F0] bg-white p-2"
      >
        {(
          [
            { id: 'conversations', label: 'Conversations', icon: MessageCircle },
            { id: 'pronunciation', label: 'Pronunciation & Pitch', icon: Volume2 },
            { id: 'listening', label: 'Listening Check', icon: Headphones },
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
              onClick={() => setMode(tab.id)}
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
            <div className="grid gap-3 sm:grid-cols-2">
              {SPEAKING_SCENARIOS.map((sc, idx) => {
                const active = idx === scenarioIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(idx)}
                    className={`flex items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition-colors ${
                      active
                        ? 'border-[#16A34A] bg-[#ECFDF3]'
                        : 'border-[#DCE4F0] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <CompanionAvatar characterId={sc.partner} mood="happy" size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#64748B]">
                        {sc.level} · {sc.japaneseTitle}
                      </p>
                      <p className="truncate font-display text-base font-bold text-[#172033]">
                        {sc.title}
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
                    Conversation Complete · +35 XP
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-[#172033]">
                    Great chat with {partner.name}!
                  </h2>
                  <p className="mt-2 text-sm text-[#475569]">
                    Say each reply out loud once more next time to build effortless speaking confidence.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectScenario(scenarioIdx)}
                    className="btn-tactile-matcha mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Replay Conversation</span>
                  </button>
                </div>
              ) : turn ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{scenario.setting}</span>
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
                        {partner.name} ({partner.japaneseName}) says:
                      </p>
                      <p className="mt-1 font-sans text-xl font-bold text-[#172033]">
                        {turn.japanese}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[#2563EB]">
                        {turn.romaji}
                      </p>
                      <p className="mt-1 text-sm text-[#475569]">{turn.english}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => speakJapanese(turn.audioText, { slow: false })}
                        className="btn-tactile-indigo inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        <span>Listen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakJapanese(turn.audioText, { slow: true })}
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
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {turn.choices.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handleChooseReply(ch.id)}
                          className="tile-tactile flex flex-col items-start rounded-2xl p-4 text-left"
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
                      ))}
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
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
                        ) : (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />
                        )}
                        <p className="text-sm font-medium">{choiceFeedback.feedback}</p>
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
                  Tokyo Pitch-Accent Melody · {pitchContour.patternName} ({pitchContour.patternJapanese})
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
                    <span className="font-mono text-[#2563EB]">{pitchWord.romaji}</span> ·{' '}
                    {pitchWord.english}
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
            key="listening"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="rounded-3xl border border-[#DCE4F0] bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E5484D]">
                  Audio Comprehension · Clip {listenIdx + 1} of {LISTENING_PROMPTS.length}
                </p>
                <h2 className="mt-1 font-display text-xl font-extrabold text-[#172033] sm:text-2xl">
                  {listenPrompt.question}
                </h2>
              </div>
              <CompanionAvatar characterId="mochi" mood="listening" size="md" />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#DCE4F0] bg-[#F8FAFD] p-5">
              <button
                type="button"
                onClick={() => speakJapanese(listenPrompt.audioText, { slow: false })}
                className="btn-tactile-torii inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Play Spoken Clip</span>
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(listenPrompt.audioText, { slow: true })}
                className="inline-flex min-h-[46px] items-center rounded-xl border border-[#DCE4F0] bg-white px-4 py-2.5 text-sm font-bold text-[#475569] hover:border-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Slow Playback
              </button>
              <button
                type="button"
                onClick={() => setListenRevealed((v) => !v)}
                className="ml-auto text-xs font-bold text-[#2563EB] hover:underline"
              >
                {listenRevealed ? 'Hide transcript' : 'Show Japanese transcript'}
              </button>

              {listenRevealed ? (
                <div className="w-full border-t border-[#E2E8F0] pt-3">
                  <p className="font-sans text-lg font-bold text-[#172033]">
                    {listenPrompt.displayScript}
                  </p>
                  <p className="font-mono text-xs text-[#64748B]">
                    {listenPrompt.romaji}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {listenPrompt.options.map((opt) => {
                const picked = listenSelected === opt.id;
                const isRight = opt.id === listenPrompt.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setListenSelected(opt.id);
                      setListenRevealed(true);
                      if (isRight) {
                        playFeedbackTone('correct');
                        onCompleteSpeaking(15);
                      } else {
                        playFeedbackTone('encourage');
                      }
                    }}
                    className={`min-h-[58px] rounded-2xl px-5 py-3.5 text-left font-display text-sm font-bold ${
                      picked && isRight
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
                  {listenSelected === listenPrompt.correctOptionId
                    ? `Nice ear! +15 XP · ${listenPrompt.explanation}`
                    : `Good try! ${listenPrompt.explanation}`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setListenIdx((i) => (i + 1) % LISTENING_PROMPTS.length);
                    setListenSelected(null);
                    setListenRevealed(false);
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
    </div>
  );
};
