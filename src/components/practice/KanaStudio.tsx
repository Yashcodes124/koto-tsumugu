import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PenTool,
  RefreshCw,
  Scale,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import type { KanaChar, KanaScript } from '../../types/curriculum';
import {
  HIRAGANA_BASIC,
  HIRAGANA_DAKUTEN,
  HIRAGANA_RULES,
  HIRAGANA_YOON,
} from '../../data/kana/hiragana';
import {
  COMMON_LOANWORDS,
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KATAKANA_FOREIGN_COMBOS,
  KATAKANA_RULES,
  KATAKANA_YOON,
} from '../../data/kana/katakana';
import { SupplementaryResourcesBar } from '../library/SupplementaryResourcesBar';
import {
  buildKanaDrillQuestions,
  KANA_CONFUSING_PAIRS,
  type KanaDrillMode,
} from '../../data/kana/kanaExercises';
import { speakJapanese } from '../../utils/audio';
import { StrokeTracingPad } from './StrokeTracingPad';

interface KanaStudioProps {
  masteredIds: string[];
  onToggleKanaMastery: (kanaId: string) => void;
  onRecordKanaAttempt: (isCorrect: boolean, xpDelta: number) => void;
  onRecordWritingPractice: () => void;
}

type KanaStudioSection =
  | 'basic'
  | 'dakuten_yoon'
  | 'rules'
  | 'confusing'
  | 'drills'
  | 'writing';

const GOJUON_ROWS = [
  { key: 'a', label: 'A' },
  { key: 'k', label: 'K' },
  { key: 's', label: 'S' },
  { key: 't', label: 'T' },
  { key: 'n', label: 'N' },
  { key: 'h', label: 'H' },
  { key: 'm', label: 'M' },
  { key: 'y', label: 'Y' },
  { key: 'r', label: 'R' },
  { key: 'w', label: 'W' },
  { key: 'n-mora', label: 'N' },
];

const VOWEL_COLS: KanaChar['column'][] = ['a', 'i', 'u', 'e', 'o'];

export const KanaStudio: React.FC<KanaStudioProps> = ({
  masteredIds,
  onToggleKanaMastery,
  onRecordKanaAttempt,
  onRecordWritingPractice,
}) => {
  const [script, setScript] = useState<KanaScript>('hiragana');
  const [section, setSection] = useState<KanaStudioSection>('basic');
  const [selectedChar, setSelectedChar] = useState<KanaChar>(HIRAGANA_BASIC[0]);

  // Drill states
  const [drillMode, setDrillMode] = useState<KanaDrillMode>('recognition');
  const [drillSubset, setDrillSubset] = useState<'basic' | 'dakuten' | 'yoon' | 'all'>('basic');
  const [drillSeed, setDrillSeed] = useState(11);
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [drillCorrect, setDrillCorrect] = useState(0);
  const [drillTotalAnswered, setDrillTotalAnswered] = useState(0);
  const [timedSecondsLeft, setTimedSecondsLeft] = useState(60);
  const [timedActive, setTimedActive] = useState(false);
  const timedAdvanceTimerRef = useRef<number | null>(null);

  const clearTimedAdvanceTimer = () => {
    if (timedAdvanceTimerRef.current !== null) {
      window.clearTimeout(timedAdvanceTimerRef.current);
      timedAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimedAdvanceTimer();
    };
  }, []);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const basicChars = script === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC;
  const dakutenChars = script === 'hiragana' ? HIRAGANA_DAKUTEN : KATAKANA_DAKUTEN;
  const yoonChars = script === 'hiragana' ? HIRAGANA_YOON : KATAKANA_YOON;
  const rules = script === 'hiragana' ? HIRAGANA_RULES : KATAKANA_RULES;
  const confusingPairs = useMemo(
    () => KANA_CONFUSING_PAIRS.filter((p) => p.script === script),
    [script]
  );

  // Sync selected character when switching script
  useEffect(() => {
    clearTimedAdvanceTimer();
    setSelectedChar(script === 'hiragana' ? HIRAGANA_BASIC[0] : KATAKANA_BASIC[0]);
    setDrillIdx(0);
    setSelectedOption(null);
    setDrillCorrect(0);
    setDrillTotalAnswered(0);
    setTimedActive(false);
    setTimedSecondsLeft(60);
  }, [script]);

  const drillQuestions = useMemo(
    () =>
      buildKanaDrillQuestions(
        script,
        drillSubset,
        drillMode,
        drillMode === 'timed_recall' ? 24 : 10,
        drillSeed
      ),
    [script, drillSubset, drillMode, drillSeed]
  );

  const currentQuestion = drillQuestions[drillIdx % drillQuestions.length];

  // Countdown timer for Timed Recall mode
  useEffect(() => {
    if (section !== 'drills' || drillMode !== 'timed_recall' || !timedActive) return;
    if (timedSecondsLeft <= 0) {
      setTimedActive(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTimedSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [section, drillMode, timedActive, timedSecondsLeft]);

  const masteredBasicCount = useMemo(() => {
    const basicIds = new Set(basicChars.map((c) => c.id));
    return masteredIds.filter((id) => basicIds.has(id)).length;
  }, [basicChars, masteredIds]);

  const handleSelectChar = (charItem: KanaChar) => {
    setSelectedChar(charItem);
    speakJapanese(charItem.audioText);
  };

  const resetDrill = (nextMode?: KanaDrillMode, nextSubset?: 'basic' | 'dakuten' | 'yoon' | 'all') => {
    clearTimedAdvanceTimer();
    const m = nextMode ?? drillMode;
    if (nextMode) setDrillMode(nextMode);
    if (nextSubset) setDrillSubset(nextSubset);
    setDrillSeed((s) => s + 7);
    setDrillIdx(0);
    setSelectedOption(null);
    setDrillCorrect(0);
    setDrillTotalAnswered(0);
    setTimedSecondsLeft(60);
    setTimedActive(m === 'timed_recall');
  };

  const handleAnswerDrill = (optionId: string) => {
    if (selectedOption !== null) return;
    if (drillMode === 'timed_recall' && timedSecondsLeft <= 0) return;

    if (drillMode === 'timed_recall' && !timedActive) {
      setTimedActive(true);
    }

    const isCorrect = optionId === currentQuestion.correctOptionId;
    setSelectedOption(optionId);
    setDrillTotalAnswered((n) => n + 1);
    if (isCorrect) {
      setDrillCorrect((c) => c + 1);
    }
    onRecordKanaAttempt(isCorrect, isCorrect ? 10 : 3);

    // Auto-advance swiftly during Timed Recall
    if (drillMode === 'timed_recall') {
      clearTimedAdvanceTimer();
      timedAdvanceTimerRef.current = window.setTimeout(() => {
        timedAdvanceTimerRef.current = null;
        setSelectedOption(null);
        setDrillIdx((idx) => (idx + 1) % drillQuestions.length);
      }, 420);
    }
  };

  const handleNextDrill = () => {
    setSelectedOption(null);
    setDrillIdx((idx) => (idx + 1) % drillQuestions.length);
  };

  const sectionTabs: { id: KanaStudioSection; label: string }[] = [
    { id: 'basic', label: 'Basic 46' },
    { id: 'dakuten_yoon', label: 'Dakuten & Yōon' },
    { id: 'rules', label: script === 'hiragana' ? 'っ & Long Vowels' : 'ー, Foreign & Loanwords' },
    { id: 'confusing', label: 'Look-Alikes' },
    { id: 'drills', label: 'Drills & Timed' },
    { id: 'writing', label: 'Stroke Tracing' },
  ];

  return (
    <div className="space-y-5">
      {/* Studio Header Banner */}
      <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
              Complete Writing System Studio · かな道場
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A2238] mt-0.5">
              {script === 'hiragana'
                ? 'Hiragana Studio — All 46 Basic + 25 Voiced + 33 Yōon'
                : 'Katakana Studio — All 46 Basic + 25 Voiced + 33 Yōon + 16 Foreign'}
            </h2>
            <p className="text-sm font-medium text-[#64748B] mt-1">
              Click any character to hear crisp audio, inspect its stroke order, practice tracing, or launch timed recall drills.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-2xl bg-[#FAF4E8] border-2 border-[#E7DCCD] p-1">
              <button
                type="button"
                onClick={() => setScript('hiragana')}
                className={`px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                  script === 'hiragana'
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#1A2238]'
                }`}
              >
                あ Hiragana
              </button>
              <button
                type="button"
                onClick={() => setScript('katakana')}
                className={`px-4 py-2 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                  script === 'katakana'
                    ? 'bg-[#E5484D] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#1A2238]'
                }`}
              >
                ア Katakana
              </button>
            </div>
          </div>
        </div>

        {/* Mastery bar + sub-navigation */}
        <div className="mt-4 pt-4 border-t border-[#F1ECE2] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {sectionTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                  section === tab.id
                    ? 'bg-[#1A2238] border-[#1A2238] text-white'
                    : 'bg-[#FFFDF8] border-[#E7DCCD] text-[#475569] hover:border-[#1A2238]/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-xs font-extrabold text-[#15803D] bg-[#DCFCE7] border border-[#86EFAC] px-3 py-1.5 rounded-xl shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {masteredBasicCount} / 46 Basic {script === 'hiragana' ? 'Hiragana' : 'Katakana'} Mastered
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: BASIC 46 INTERACTIVE GOJUON CHART */}
      {section === 'basic' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-4 sm:p-5 shadow-sm overflow-x-auto">
            <div className="grid grid-cols-6 gap-2 mb-2 text-center text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
              <div>Row</div>
              <div>A</div>
              <div>I</div>
              <div>U</div>
              <div>E</div>
              <div>O</div>
            </div>

            <div className="space-y-2">
              {GOJUON_ROWS.map((rowMeta) => {
                const rowChars = basicChars.filter((c) => c.row === rowMeta.key);
                if (rowMeta.key === 'n-mora') {
                  const nChar = rowChars[0];
                  if (!nChar) return null;
                  const isSelected = selectedChar.id === nChar.id;
                  const isMastered = masteredSet.has(nChar.id);
                  return (
                    <div key={rowMeta.key} className="grid grid-cols-6 gap-2 items-center">
                      <div className="text-center text-xs font-extrabold text-[#64748B]">N</div>
                      <button
                        type="button"
                        onClick={() => handleSelectChar(nChar)}
                        className={`relative rounded-2xl border-2 py-2.5 px-1 text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#E0F2FE] border-[#0284C7] shadow-sm scale-[1.03]'
                            : isMastered
                              ? 'bg-[#F0FDF4] border-[#86EFAC]'
                              : 'bg-[#FFFDF8] border-[#E7DCCD] hover:border-[#0284C7]/60'
                        }`}
                      >
                        <div className="font-jp text-2xl font-bold text-[#1A2238]">{nChar.char}</div>
                        <div className="text-[11px] font-extrabold text-[#64748B]">{nChar.romaji}</div>
                        {isMastered && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#16A34A]" />
                        )}
                      </button>
                      <div className="col-span-4 text-xs font-semibold text-[#64748B] pl-2">
                        Syllabic nasal consonant (1 full rhythmic beat)
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={rowMeta.key} className="grid grid-cols-6 gap-2 items-center">
                    <div className="text-center text-xs font-extrabold text-[#64748B]">
                      {rowMeta.label}
                    </div>
                    {VOWEL_COLS.map((col) => {
                      const item = rowChars.find((c) => c.column === col);
                      if (!item) {
                        return (
                          <div
                            key={`${rowMeta.key}-${col}`}
                            className="h-[62px] rounded-2xl border border-dashed border-[#EDE3D4] bg-[#FAF4E8]/40"
                          />
                        );
                      }
                      const isSelected = selectedChar.id === item.id;
                      const isMastered = masteredSet.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectChar(item)}
                          className={`relative rounded-2xl border-2 py-2 px-1 text-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#E0F2FE] border-[#0284C7] shadow-sm scale-[1.03]'
                              : isMastered
                                ? 'bg-[#F0FDF4] border-[#86EFAC]'
                                : 'bg-[#FFFDF8] border-[#E7DCCD] hover:border-[#0284C7]/60'
                          }`}
                        >
                          <div className="font-jp text-2xl font-bold text-[#1A2238] leading-tight">
                            {item.char}
                          </div>
                          <div className="text-[11px] font-extrabold text-[#64748B]">
                            {item.romaji}
                          </div>
                          {isMastered && (
                            <span
                              title="Mastered"
                              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#16A34A]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Character Inspector Card */}
          <div className="lg:col-span-4 rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm space-y-4 sticky top-24">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                Character Inspector
              </span>
              <span className="rounded-xl bg-[#FAF4E8] border border-[#E7DCCD] px-2.5 py-1 text-xs font-extrabold text-[#475569]">
                {selectedChar.strokeCount} {selectedChar.strokeCount === 1 ? 'stroke' : 'strokes'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-3xl bg-[#FFF7ED] border-2 border-[#FED7AA] flex items-center justify-center font-jp text-5xl font-bold text-[#1A2238] shrink-0">
                {selectedChar.char}
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#1A2238]">{selectedChar.romaji}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5 capitalize">
                  {selectedChar.script} · {selectedChar.category}
                </p>
                <button
                  type="button"
                  onClick={() => speakJapanese(selectedChar.audioText)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] px-3 py-1.5 text-xs font-extrabold text-[#0369A1] hover:bg-[#BAE6FD]/60 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Pronounce
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                Memory Tip
              </p>
              <p className="text-sm font-semibold text-[#1A2238] mt-1 leading-snug">
                {selectedChar.mnemonic}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFDF8] border border-[#E7DCCD] p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                  Example Word
                </p>
                <p className="font-jp text-lg font-bold text-[#1A2238]">
                  {selectedChar.exampleWord.japanese}
                </p>
                <p className="text-xs font-semibold text-[#64748B]">
                  {selectedChar.exampleWord.romaji} — {selectedChar.exampleWord.english}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(selectedChar.exampleWord.japanese)}
                aria-label={`Play example word ${selectedChar.exampleWord.japanese}`}
                className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center hover:bg-[#BAE6FD] cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onToggleKanaMastery(selectedChar.id)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                  masteredSet.has(selectedChar.id)
                    ? 'bg-[#DCFCE7] border-2 border-[#86EFAC] text-[#15803D]'
                    : 'bg-[#FAF4E8] border-2 border-[#E7DCCD] text-[#1A2238] hover:border-[#16A34A]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {masteredSet.has(selectedChar.id) ? 'Mastered ✓ (Click to Unmark)' : 'Mark Character Mastered (+5 XP)'}
              </button>

              <button
                type="button"
                onClick={() => setSection('writing')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E5484D] text-white px-4 py-2.5 text-sm font-extrabold shadow-[0_4px_0_#B91C1C] active:translate-y-0.5 cursor-pointer"
              >
                <PenTool className="w-4 h-4" />
                Practice Stroke Order & Tracing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: DAKUTEN, HANDAKUTEN & YOON */}
      {section === 'dakuten_yoon' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm">
            <h3 className="text-lg font-extrabold text-[#1A2238]">
              Dakuten (゛) & Handakuten (゜) — 25 Voiced & P-Row Sounds
            </h3>
            <p className="text-sm font-medium text-[#64748B] mt-0.5 mb-4">
              Tap any character to hear how two small marks soften K→G, S→Z, T→D, H→B, or how a small circle turns H→P.
            </p>
            <div className="grid grid-cols-5 gap-2.5">
              {dakutenChars.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectChar(item)}
                  className={`rounded-2xl border-2 p-2.5 text-center transition-all cursor-pointer ${
                    selectedChar.id === item.id
                      ? 'bg-[#E0F2FE] border-[#0284C7]'
                      : 'bg-[#FFFDF8] border-[#E7DCCD] hover:border-[#0284C7]/60'
                  }`}
                >
                  <div className="font-jp text-2xl font-bold text-[#1A2238]">{item.char}</div>
                  <div className="text-xs font-extrabold text-[#0284C7]">{item.romaji}</div>
                  <div className="text-[11px] font-medium text-[#64748B] truncate mt-0.5">
                    {item.exampleWord.japanese}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm">
            <h3 className="text-lg font-extrabold text-[#1A2238]">
              Contracted Sounds (Yōon / 拗音) — All 33 Combinations
            </h3>
            <p className="text-sm font-medium text-[#64748B] mt-0.5 mb-4">
              Combine an i-column kana with a small ゃ/ゅ/ょ (or ャ/ュ/ョ) to pronounce one crisp blended beat.
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {yoonChars.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectChar(item)}
                  className={`rounded-2xl border-2 p-2.5 text-center transition-all cursor-pointer ${
                    selectedChar.id === item.id
                      ? 'bg-[#FEF3C7] border-[#D97706]'
                      : 'bg-[#FFFDF8] border-[#E7DCCD] hover:border-[#D97706]/60'
                  }`}
                >
                  <div className="font-jp text-xl font-bold text-[#1A2238]">{item.char}</div>
                  <div className="text-xs font-extrabold text-[#B45309]">{item.romaji}</div>
                  <div className="text-[11px] font-medium text-[#64748B] truncate">
                    {item.exampleWord.english}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: SOKUON, LONG VOWELS, FOREIGN COMBOS & LOANWORDS */}
      {section === 'rules' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm space-y-3"
              >
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                    {rule.japaneseTitle}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1A2238] mt-0.5">{rule.title}</h3>
                  <p className="text-sm font-medium text-[#475569] mt-1 leading-relaxed">
                    {rule.summary}
                  </p>
                </div>

                <div className="space-y-2">
                  {rule.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#E7DCCD] p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-jp text-base font-bold text-[#1A2238]">{ex.japanese}</p>
                        <p className="text-xs font-extrabold text-[#0284C7]">
                          {ex.romaji} · <span className="text-[#475569]">{ex.english}</span>
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">{ex.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakJapanese(ex.japanese.replace(' vs ', '、'))}
                        className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0 hover:bg-[#BAE6FD] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {script === 'katakana' && (
            <>
              <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm">
                <h3 className="text-lg font-extrabold text-[#1A2238]">
                  Extended Foreign-Word Combinations (16 Modern Katakana Pairs)
                </h3>
                <p className="text-sm font-medium text-[#64748B] mt-0.5 mb-4">
                  Used for non-native sounds like fa/fi/fe/fo, ti/di, wi/we/wo, va/vi/ve/vo, and she/je/che.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {KATAKANA_FOREIGN_COMBOS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => speakJapanese(item.exampleWord.japanese)}
                      className="rounded-2xl bg-[#FFFDF8] border-2 border-[#E7DCCD] hover:border-[#E5484D] p-2.5 text-center transition-all cursor-pointer"
                    >
                      <div className="font-jp text-xl font-bold text-[#1A2238]">{item.char}</div>
                      <div className="text-xs font-extrabold text-[#E5484D]">{item.romaji}</div>
                      <div className="text-[11px] font-semibold text-[#64748B] truncate mt-0.5">
                        {item.exampleWord.japanese}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm">
                <h3 className="text-lg font-extrabold text-[#1A2238]">
                  20 Everyday Katakana Loanwords
                </h3>
                <p className="text-sm font-medium text-[#64748B] mt-0.5 mb-4">
                  Click any card to practice reading menus, signs, and everyday Japanese loanwords aloud.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {COMMON_LOANWORDS.map((word) => (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => speakJapanese(word.audioText)}
                      className="text-left rounded-2xl bg-[#FFFDF8] border-2 border-[#E7DCCD] hover:border-[#0284C7] p-3 flex items-center justify-between gap-2 transition-all cursor-pointer"
                    >
                      <div>
                        <p className="font-jp text-base font-bold text-[#1A2238]">{word.japanese}</p>
                        <p className="text-xs font-extrabold text-[#0284C7]">{word.english}</p>
                        <p className="text-[11px] text-[#64748B]">{word.romaji} · {word.originNote}</p>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* SECTION 4: CONFUSING CHARACTER COMPARISONS */}
      {section === 'confusing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {confusingPairs.map((pair) => (
            <div
              key={pair.id}
              className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E5484D]">
                <Scale className="w-4 h-4" />
                Look-Alike Comparison
              </div>
              <div className="flex items-center gap-3">
                {pair.chars.map((ch, idx) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => speakJapanese(ch)}
                    className="flex-1 rounded-2xl bg-[#FFFDF8] border-2 border-[#E7DCCD] hover:border-[#0284C7] py-3 text-center transition-all cursor-pointer"
                  >
                    <div className="font-jp text-4xl font-bold text-[#1A2238]">{ch}</div>
                    <div className="text-sm font-extrabold text-[#0284C7] mt-1">
                      {pair.romaji[idx]}
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-[#1A2238] leading-relaxed">
                {pair.differenceTip}
              </p>
              <p className="text-xs font-bold text-[#64748B] bg-[#FAF4E8] rounded-xl px-3 py-2">
                Compare: {pair.examplePair}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 5: INTERACTIVE DRILLS (4 MODES INCL. TIMED RECALL) */}
      {section === 'drills' && currentQuestion && (
        <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['recognition', 'Recognition'],
                  ['char_to_sound', 'Char → Sound'],
                  ['sound_to_char', 'Sound → Char'],
                  ['timed_recall', '60s Timed Recall'],
                ] as [KanaDrillMode, string][]
              ).map(([modeId, label]) => (
                <button
                  key={modeId}
                  type="button"
                  onClick={() => resetDrill(modeId)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition-all ${
                    drillMode === modeId
                      ? 'bg-[#E5484D] border-[#E5484D] text-white'
                      : 'bg-[#FFFDF8] border-[#E7DCCD] text-[#475569]'
                  }`}
                >
                  {modeId === 'timed_recall' && <Zap className="w-3.5 h-3.5" />}
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Kana drill subset"
                value={drillSubset}
                onChange={(e) =>
                  resetDrill(drillMode, e.target.value as 'basic' | 'dakuten' | 'yoon' | 'all')
                }
                className="rounded-xl bg-[#FAF4E8] border-2 border-[#E7DCCD] px-3 py-1.5 text-xs font-extrabold text-[#1A2238]"
              >
                <option value="basic">Basic 46</option>
                <option value="dakuten">Dakuten / Handakuten</option>
                <option value="yoon">Yōon Combinations</option>
                <option value="all">Full {script} Set</option>
              </select>

              <span className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-3 py-1.5 text-xs font-extrabold text-[#15803D]">
                {drillCorrect}/{drillTotalAnswered} correct
              </span>

              {drillMode === 'timed_recall' && (
                <span
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
                    timedSecondsLeft <= 10
                      ? 'bg-[#FFE4E6] border-[#FDA4AF] text-[#BE123C]'
                      : 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {timedSecondsLeft}s
                </span>
              )}
            </div>
          </div>

          {drillMode === 'timed_recall' && timedSecondsLeft === 0 ? (
            <div className="rounded-3xl bg-[#FFFDF8] border-2 border-[#FDE68A] p-6 text-center space-y-3">
              <Sparkles className="w-9 h-9 text-[#D97706] mx-auto" />
              <h3 className="text-xl font-extrabold text-[#1A2238]">Time’s Up — Sprint Complete!</h3>
              <p className="text-sm font-semibold text-[#475569]">
                You answered <span className="text-[#15803D] font-extrabold">{drillCorrect}</span> of{' '}
                {drillTotalAnswered} Kana correctly in 60 seconds.
              </p>
              <button
                type="button"
                onClick={() => resetDrill('timed_recall')}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E5484D] text-white px-5 py-2.5 text-sm font-extrabold shadow-[0_4px_0_#B91C1C] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Run Another 60s Sprint
              </button>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="text-center space-y-3">
                <p className="text-sm font-bold text-[#64748B]">{currentQuestion.prompt}</p>

                {currentQuestion.cueText && (
                  <div className="inline-flex items-center justify-center min-w-[116px] h-28 px-6 rounded-3xl bg-[#FFF7ED] border-2 border-[#FED7AA] font-jp text-6xl font-bold text-[#1A2238]">
                    {currentQuestion.cueText}
                  </div>
                )}

                {currentQuestion.audioText && (
                  <div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(currentQuestion.audioText!)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#0284C7] text-white px-5 py-2.5 text-sm font-extrabold shadow-[0_4px_0_#0369A1] active:translate-y-0.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      Play Pronunciation Audio
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {currentQuestion.options.map((opt) => {
                  const isPicked = selectedOption === opt.id;
                  const isCorrect = opt.id === currentQuestion.correctOptionId;
                  const revealed = selectedOption !== null;
                  let cls = 'bg-[#FFFDF8] border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]';
                  if (revealed && isCorrect) {
                    cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]';
                  } else if (revealed && isPicked && !isCorrect) {
                    cls = 'bg-[#FFE4E6] border-[#E5484D] text-[#9F1239]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAnswerDrill(opt.id)}
                      disabled={revealed}
                      className={`rounded-2xl border-2 p-4 text-center transition-all cursor-pointer ${cls}`}
                    >
                      <div
                        className={
                          drillMode === 'sound_to_char'
                            ? 'font-jp text-3xl font-bold'
                            : 'text-xl font-extrabold'
                        }
                      >
                        {opt.label}
                      </div>
                      {opt.sublabel && (
                        <div className="text-xs font-semibold text-[#64748B] mt-1">
                          {opt.sublabel}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption && drillMode !== 'timed_recall' && (
                <div className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1A2238]">
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextDrill}
                    className="rounded-xl bg-[#1A2238] text-white px-4 py-2 text-xs font-extrabold shrink-0 cursor-pointer"
                  >
                    Next Character →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION 6: DEDICATED WRITING & STROKE-ORDER TRACING */}
      {section === 'writing' && (
        <div className="rounded-3xl bg-white/95 border-2 border-[#E7DCCD] p-5 sm:p-6 shadow-sm space-y-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#B45309] mb-2">
              Choose a {script === 'hiragana' ? 'Hiragana' : 'Katakana'} Character to Trace
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
              {basicChars.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedChar(item)}
                  className={`w-10 h-10 rounded-xl border-2 font-jp text-lg font-bold transition-all cursor-pointer ${
                    selectedChar.id === item.id
                      ? 'bg-[#E5484D] border-[#E5484D] text-white'
                      : 'bg-[#FFFDF8] border-[#E7DCCD] text-[#1A2238] hover:border-[#0284C7]'
                  }`}
                >
                  {item.char}
                </button>
              ))}
            </div>
          </div>

          <StrokeTracingPad
            character={selectedChar.char}
            readingLabel={`${selectedChar.romaji} (${selectedChar.script})`}
            meaningLabel={`Example: ${selectedChar.exampleWord.japanese} (${selectedChar.exampleWord.english})`}
            strokeCount={selectedChar.strokeCount}
            strokeSteps={selectedChar.strokeSteps}
            audioText={selectedChar.audioText}
            onCompletePractice={onRecordWritingPractice}
          />
        </div>
      )}

      <SupplementaryResourcesBar
        domain="kana"
        heading="Optional Kana study guides"
        compact
      />
    </div>
  );
};
