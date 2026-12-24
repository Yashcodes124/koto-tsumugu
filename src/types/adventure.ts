import type { SkillMasteryData } from './curriculum';

export type AppTab =
  | 'home'
  | 'journey'
  | 'kanji'
  | 'practice'
  | 'speaking'
  | 'review'
  | 'library'
  | 'profile';

export type CharacterId = 'mochi' | 'hana' | 'ren' | 'sora';

export type CharacterMood =
  | 'happy'
  | 'explaining'
  | 'encouraging'
  | 'celebrating'
  | 'listening';

export type JlptTrack = 'Foundation' | 'N5' | 'N4' | 'N3';

export type RegionId =
  | 'hiragana-harbor'
  | 'katakana-market'
  | 'foundation-village'
  | 'n5-sakura-district'
  | 'n4-kyoto'
  | 'n3-mountain-journey';

export type LessonStatus = 'completed' | 'active' | 'available' | 'locked';

export type ExerciseKind =
  | 'multiple_choice'
  | 'audio_match'
  | 'particle_fill'
  | 'sentence_build';

export type LessonIconId =
  | 'lighthouse'
  | 'wave'
  | 'lantern'
  | 'matcha'
  | 'blossom'
  | 'scroll'
  | 'torii'
  | 'train'
  | 'pagoda'
  | 'mountain';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  japaneseName: string;
  role: string;
  homeRegion: string;
  accentColor: string;
  softBg: string;
  greetingLine: string;
  correctLines: string[];
  encourageLines: string[];
  celebrateLine: string;
}

export interface WorldRegion {
  id: RegionId;
  name: string;
  japaneseName: string;
  track: JlptTrack;
  tagline: string;
  description: string;
  guideCharacter: CharacterId;
  /** Visual marker coordinates on the 16:9 illustrated world map (0..100%) */
  mapX: number;
  mapY: number;
  accentHex: string;
  sceneImage: string;
  icon: LessonIconId;
  lessonIds: string[];
}

export interface LessonExample {
  id: string;
  japanese: string;
  reading?: string;
  romaji: string;
  english: string;
  note: string;
  audioText: string;
}

export interface LessonExercise {
  id: string;
  kind: ExerciseKind;
  phase: 'practice' | 'assessment';
  prompt: string;
  japaneseCue?: string;
  romajiHint?: string;
  audioText?: string;
  /** For multiple_choice, audio_match, particle_fill */
  options?: {
    id: string;
    label: string;
    sublabel?: string;
  }[];
  correctOptionId?: string;
  /** For sentence_build */
  wordTiles?: string[];
  correctSequence?: string[];
  explanation: string;
}

export interface LessonReviewSeed {
  id: string;
  japanese: string;
  romaji: string;
  english: string;
  category: 'hiragana' | 'katakana' | 'greeting' | 'vocabulary' | 'grammar' | 'particle' | 'kanji';
  exampleSentence: string;
  exampleEnglish: string;
  lessonId: string;
}

export interface LessonDefinition {
  id: string;
  order: number;
  regionId: RegionId;
  track: JlptTrack;
  title: string;
  japaneseSubtitle: string;
  shortDescription: string;
  guideCharacter: CharacterId;
  icon: LessonIconId;
  xpReward: number;
  estimatedMinutes: number;
  /** Whether this lesson is fully playable */
  isPlayable: boolean;
  /** Optional unit grouping label to keep region lists focused and scannable */
  unitLabel?: string;
  /** Lesson IDs required before unlocking (empty means open at start) */
  prerequisiteIds: string[];
  introTitle: string;
  introSummary: string;
  culturalTip: string;
  examples: LessonExample[];
  exercises: LessonExercise[];
  reviewSeeds: LessonReviewSeed[];
}

export type ReviewContentType =
  | 'vocabulary'
  | 'grammar'
  | 'kanji'
  | 'kana'
  | 'lesson';

export type ReviewRatingInt = 1 | 2 | 3 | 4;

export type FsrsCardStateCode = 0 | 1 | 2 | 3;

export interface SerializedFsrsCard {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: FsrsCardStateCode;
  last_review: string | null;
}

export interface ReviewHistoryEntry {
  id?: string;
  itemId: string;
  rating: ReviewRatingInt;
  reviewedAt: string;
  stateBefore?: FsrsCardStateCode;
  scheduledDays?: number;
}

export interface FsrsUserSettings {
  desiredRetention: number;
  dailyNewCardLimit?: number;
}

export interface ReviewProgressEntry {
  itemId: string;
  strength: number; // 0 to 5 (derived from FSRS state & stability)
  needsReview: boolean;
  lastReviewedAt: string | null;
  correctStreak: number;
  fsrs?: SerializedFsrsCard;
  contentType?: ReviewContentType;
  jlptLevel?: JlptTrack;
  enrolledAt?: string;
}

export interface CompletedLessonRecord {
  lessonId: string;
  completedAt: string;
  bestAccuracy: number; // 0..100
  xpEarned: number;
  completions: number;
}

export interface LearnerProgress {
  learnerName: string;
  xp: number;
  dailyXp: number;
  dailyGoalXp: number;
  streakDays: number;
  completedLessons: Record<string, CompletedLessonRecord>;
  practiceSessionsCompleted: number;
  speakingSessionsCompleted: number;
  reviewEntries: Record<string, ReviewProgressEntry>;
  unlockedAchievementIds: string[];
  lastActiveDate: string;
  /** Backward-compatible domain mastery & JLPT mock metrics stored inside JSONB progress_data */
  skillMastery?: SkillMasteryData;
  /** FSRS retention & queue preferences stored inside JSONB progress_data */
  fsrsSettings?: FsrsUserSettings;
  /** Real recorded review attempts used for honest retention & daily stats */
  reviewHistory?: ReviewHistoryEntry[];
  /** True when cloud review_logs exceeded the explicit pagination safety cap */
  reviewHistoryTruncated?: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  japaneseTitle: string;
  description: string;
  xpBonus: number;
  icon: LessonIconId;
  check: (progress: LearnerProgress) => boolean;
}

export type PracticeCategory =
  | 'kana'
  | 'vocabulary'
  | 'grammar'
  | 'kanji'
  | 'reading'
  | 'writing'
  | 'sentence';

export interface PracticeQuestion {
  id: string;
  category: PracticeCategory;
  track: JlptTrack;
  prompt: string;
  japaneseCue?: string;
  romajiHint?: string;
  kanjiMeta?: {
    character: string;
    onyomi: string;
    kunyomi: string;
    meaning: string;
    radicalHint: string;
  };
  audioText?: string;
  kind: 'choice' | 'sentence';
  options?: { id: string; label: string; sublabel?: string }[];
  correctOptionId?: string;
  wordTiles?: string[];
  correctSequence?: string[];
  explanation: string;
  xpReward: number;
}

export interface SpeakingTurn {
  id: string;
  speaker: CharacterId;
  japanese: string;
  romaji: string;
  english: string;
  audioText: string;
  promptForLearner: string;
  choices: {
    id: string;
    japanese: string;
    romaji: string;
    english: string;
    isNatural: boolean;
    feedback: string;
  }[];
}

export interface SpeakingScenario {
  id: string;
  title: string;
  japaneseTitle: string;
  regionId: RegionId;
  partner: CharacterId;
  level: JlptTrack;
  setting: string;
  turns: SpeakingTurn[];
}

export interface PitchAccentWord {
  id: string;
  japanese: string;
  reading: string;
  romaji: string;
  english: string;
  morae: string[];
  dropIndex: number;
  tip: string;
}

export interface ListeningPrompt {
  id: string;
  audioText: string;
  displayScript: string;
  romaji: string;
  question: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}
