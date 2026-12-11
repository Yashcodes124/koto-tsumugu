export type AppView = 'dashboard' | 'modes' | 'lesson' | 'system';

export type LearningModeId = 'script' | 'reading' | 'cadence';

export type LearningExperienceId = 'explore' | 'focus' | 'academy';

export type FuriganaPolicy = 'always' | 'tap' | 'hidden';

export type SessionFocus = 'balanced' | 'new' | 'review';

export type LessonStatus = 'completed' | 'in_progress' | 'upcoming';

export interface SessionConfig {
  experience: LearningExperienceId;
  mode: LearningModeId;
  durationMinutes: 5 | 12 | 20;
  furiganaPolicy: FuriganaPolicy;
  focus: SessionFocus;
}

export interface LearningExperienceSpec {
  id: LearningExperienceId;
  index: string;
  nameEn: string;
  nameJp: string;
  tagline: string;
  description: string;
  rhythmNote: string;
  tone: 'moss' | 'persimmon' | 'mulberry';
  highlights: string[];
}

export interface RubySegment {
  text: string;
  reading?: string;
}

export interface PitchWord {
  id: string;
  surface: string;
  reading: string;
  morae: string[];
  /** 0 = Heiban (flat), 1 = Atamadaka (head-high), 2..N-1 = Nakadaka, N = Odaka */
  dropIndex: number;
  meaning: string;
  registerNote: string;
}

export interface KanjiSpecimen {
  character: string;
  meaning: string;
  jlpt: string;
  strokes: number;
  onyomi: string[];
  kunyomi: string[];
  radicals: { glyph: string; label: string }[];
  editorialNote: string;
  exampleSentence: RubySegment[];
  exampleTranslation: string;
}

export interface CuratedLesson {
  id: string;
  number: string;
  titleEn: string;
  titleJp: string;
  titleReading: string;
  volume: string;
  mode: LearningModeId;
  level: string;
  durationMinutes: number;
  progress: number;
  status: LessonStatus;
  summary: string;
}

export interface LearningModeSpec {
  id: LearningModeId;
  index: string;
  nameEn: string;
  nameJp: string;
  subtitle: string;
  description: string;
  methodologyNote: string;
  imageUrl: string;
  imageAlt: string;
  cadenceLabel: string;
  accentTone: 'mulberry' | 'moss' | 'persimmon';
  focusAreas: string[];
  samplePreview: {
    kicker: string;
    japanese: RubySegment[];
    romanization: string;
    gloss: string;
  };
}

export interface LessonPreviewItem {
  id: string;
  mode: LearningModeId;
  kicker: string;
  promptSegments: RubySegment[];
  translation: string;
  note: string;
  pitchWord?: PitchWord;
  kanjiFocus?: {
    character: string;
    strokes: number;
    radicalSummary: string;
  };
  question: string;
  options: { id: string; label: string; sublabel?: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface ColorTokenSpec {
  name: string;
  japaneseName: string;
  token: string;
  hex: string;
  role: string;
  budgetGroup: 'Paper Surfaces' | 'Plum Architecture' | 'Pigment Accents';
  pairedAgainstHex: string;
  pairedAgainstLabel: string;
}

export interface WeeklyCadenceDay {
  day: string;
  dayJp: string;
  minutes: number;
  target: number;
}
