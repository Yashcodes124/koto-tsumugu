import type { JlptTrack } from './adventure';

export type KanaScript = 'hiragana' | 'katakana';

export type KanaCategory =
  | 'basic'
  | 'dakuten'
  | 'handakuten'
  | 'yoon'
  | 'foreign';

export interface KanaChar {
  id: string;
  char: string;
  romaji: string;
  script: KanaScript;
  category: KanaCategory;
  row: string;
  column: 'a' | 'i' | 'u' | 'e' | 'o' | 'n' | 'ya' | 'yu' | 'yo' | 'ext';
  strokeCount: number;
  strokeSteps: string[];
  mnemonic: string;
  exampleWord: {
    japanese: string;
    romaji: string;
    english: string;
  };
  audioText: string;
}

export interface KanaRulePattern {
  id: string;
  script: KanaScript;
  title: string;
  japaneseTitle: string;
  summary: string;
  examples: {
    japanese: string;
    romaji: string;
    english: string;
    note: string;
  }[];
}

export interface KanaConfusingPair {
  id: string;
  script: KanaScript;
  chars: string[];
  romaji: string[];
  differenceTip: string;
  examplePair: string;
}

export interface VocabEntry {
  id: string;
  track: JlptTrack;
  topic: string;
  japanese: string;
  reading: string;
  romaji: string;
  english: string;
  exampleSentence: string;
  exampleRomaji: string;
  exampleEnglish: string;
  exampleNote?: string;
  audioText: string;
}

export interface GrammarPracticeItem {
  id: string;
  prompt: string;
  japaneseCue: string;
  options: { id: string; label: string; sublabel?: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface GrammarEntry {
  id: string;
  track: JlptTrack;
  pattern: string;
  meaning: string;
  formation: string;
  explanation: string;
  examples: {
    japanese: string;
    furigana?: string;
    romaji: string;
    english: string;
  }[];
  commonMistakes: string[];
  practiceQuestions: GrammarPracticeItem[];
}

export interface KanjiRadicalInfo {
  symbol: string;
  name: string;
  meaning: string;
}

export interface KanjiExampleSentence {
  japanese: string;
  furigana: string;
  romaji: string;
  english: string;
}

export interface KanjiEntry {
  id: string;
  character: string;
  track: 'N5' | 'N4' | 'N3';
  unitNumber: number;
  unitTitle: string;
  strokes: number;
  onyomi: string[];
  kunyomi: string[];
  meaning: string;
  meanings: string[];
  radical: KanjiRadicalInfo;
  components: string[];
  radicalHint: string;
  strokeSteps: string[];
  compounds: {
    word: string;
    reading: string;
    romaji: string;
    meaning: string;
  }[];
  exampleSentence: KanjiExampleSentence;
  audioText: string;
}

export interface KanjiProgressRecord {
  kanjiId: string;
  masteryLevel: number; // 0..5 (4+ mastered)
  attempts: number;
  correct: number;
  weakCount: number;
  traced: boolean;
  lastPracticedAt: string | null;
  nextReviewAt: string | null;
}

export interface ReadingPassage {
  id: string;
  track: JlptTrack;
  title: string;
  japaneseTitle: string;
  genre: string;
  paragraphs: string[];
  furiganaParagraphs?: string[];
  romajiParagraphs?: string[];
  romajiSummary: string;
  englishParagraphs?: string[];
  englishTranslation?: string;
  glossary: { term: string; reading: string; meaning: string }[];
  questions: {
    id: string;
    prompt: string;
    options: { id: string; label: string }[];
    correctOptionId: string;
    explanation: string;
  }[];
}

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}

export type ListeningDifficulty = 'Beginner' | 'Core' | 'Challenge';

export interface ListeningExpressionNote {
  expression: string;
  reading?: string;
  level: 'Core N5' | 'Beginner Extension' | 'Beyond N5';
  note: string;
}

export interface ListeningDialogue {
  id: string;
  track: JlptTrack;
  title: string;
  setting: string;
  difficulty?: ListeningDifficulty;
  speakers: string[];
  lines: {
    speaker: string;
    japanese: string;
    romaji: string;
    english: string;
  }[];
  audioText: string;
  expressionNotes?: ListeningExpressionNote[];
  question: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
  questions?: ListeningQuestion[];
}

export type WritingPromptKind = 'message' | 'paragraph' | 'diary';

export interface WritingExpressionNote {
  expression: string;
  reading?: string;
  level: 'Core N5' | 'Beginner Extension' | 'Beyond N5';
  note: string;
}

export interface WritingPrompt {
  id: string;
  track: JlptTrack;
  kind: WritingPromptKind;
  stage?: 1 | 2 | 3 | 4;
  stageLabel?: string;
  audience?: string;
  title: string;
  japaneseTitle: string;
  learningObjective?: string;
  instructions?: string;
  scenario: string;
  targetPatterns: string[];
  usefulVocabulary?: { japanese: string; reading: string; english: string }[];
  expressionNotes?: WritingExpressionNote[];
  requiredKeywords: string[];
  checklist: string[];
  modelJapanese: string;
  modelFurigana?: string;
  modelRomaji: string;
  modelEnglish: string;
}

export type JlptExamLevel = 'N5' | 'N4' | 'N3';

export type JlptExamSectionKind =
  | 'vocabulary'
  | 'kanji_reading'
  | 'grammar'
  | 'sentence_ordering'
  | 'reading'
  | 'listening';

export interface JlptExamQuestion {
  id: string;
  section: JlptExamSectionKind;
  prompt: string;
  passage?: string;
  japaneseCue?: string;
  audioText?: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface JlptMockExam {
  id: string;
  level: JlptExamLevel;
  title: string;
  japaneseTitle: string;
  description: string;
  timeLimitMinutes: number;
  passingPercent: number;
  questions: JlptExamQuestion[];
}

export type SkillDomain =
  | 'kana'
  | 'vocabulary'
  | 'grammar'
  | 'kanji'
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'writing';

export interface SkillAttemptRecord {
  attempts: number;
  correct: number;
}

export interface JlptMockRecord {
  level: JlptExamLevel;
  bestScore: number;
  totalQuestions: number;
  bestPercent: number;
  attempts: number;
  passed: boolean;
  lastTakenAt: string;
  sectionScores: Record<string, { correct: number; total: number }>;
}

export interface SkillMasteryData {
  kanaMasteredIds: string[];
  skillStats: Record<SkillDomain, SkillAttemptRecord>;
  jlptMockHistory: Partial<Record<JlptExamLevel, JlptMockRecord>>;
  /** JLPT mock exam levels that already earned their one-time completion XP award */
  jlptMockAwardedLevels?: JlptExamLevel[];
  kanjiProgress?: Record<string, KanjiProgressRecord>;
  dailyKanjiTarget?: number;
  dailyKanjiDate?: string;
  dailyKanjiIds?: string[];
  kanjiAssessmentsPassed?: Partial<Record<'N5' | 'N4' | 'N3', number>>;
  /** Kanji assessment levels that already earned their one-time completion XP award */
  kanjiAssessmentAwardedLevels?: ('N5' | 'N4' | 'N3')[];
  /** Persisted per-question Reading comprehension answers (backward-compatible JSONB) */
  readingAnswers?: Record<string, string>;
  /** Persisted per-clip Listening comprehension answers (backward-compatible JSONB) */
  listeningAnswers?: Record<string, string>;
  /** Kana IDs that already earned their one-time mastery XP award */
  kanaAwardedIds?: string[];
  /** Kanji IDs whose lesson study button already earned its one-time XP award */
  kanjiStudiedIds?: string[];
  /** Speaking scenario IDs completed at least once (awarded XP once) */
  speakingCompletedIds?: string[];
  /** Practice drill question IDs that already earned their one-time XP award */
  practiceAwardedIds?: string[];
  /** Stable practice session IDs whose completion count has already been recorded */
  practiceCompletedSessionIds?: string[];
  /** Writing composition prompt IDs completed at least once (awarded XP once) */
  writingCompletedIds?: string[];
  /** Bounded autosaved Writing composition drafts keyed by prompt ID */
  writingDrafts?: Record<string, string>;
  /** Bounded Writing self-check checklist states keyed by `${promptId}-${idx}` */
  writingChecklist?: Record<string, boolean>;
}
