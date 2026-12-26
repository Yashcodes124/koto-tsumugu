import type { CuratedLesson, LearningModeId } from '../types/koto';
import { normalizeWritingInput, getWritingMinJapaneseChars } from './writingEvaluator';

export type PitchPatternName = 'Heiban' | 'Atamadaka' | 'Nakadaka' | 'Odaka';

export interface PitchMoraNode {
  mora: string;
  level: 'H' | 'L';
  isDropMora: boolean;
  x: number;
  y: number;
}

export interface PitchContourResult {
  patternName: PitchPatternName;
  patternJapanese: string;
  nodes: PitchMoraNode[];
  particleNode: { label: string; level: 'H' | 'L'; x: number; y: number };
  polylinePoints: string;
}

/**
 * Parses a 6-character hex string (#RRGGBB or RRGGBB) into normalized RGB [0..1].
 */
function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors, rounded to 2 decimal places.
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function getWcagGrade(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Decorative' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Decorative';
}

export function calculateCompletionPercent(completed: number, total: number): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(completed, total));
  return Math.round((clamped / total) * 100);
}

/**
 * Builds standard Tokyo Japanese pitch-accent contour coordinates for SVG visualization.
 * dropIndex = 0 -> Heiban (L H H ... + H particle)
 * dropIndex = 1 -> Atamadaka (H L L ... + L particle)
 * 1 < dropIndex < morae.length -> Nakadaka (L H ... H[drop] L ... + L particle)
 * dropIndex === morae.length -> Odaka (L H ... H[drop] + L particle)
 */
export function buildPitchContour(
  morae: string[],
  dropIndex: number,
  stepX = 48,
  highY = 18,
  lowY = 46,
  paddingX = 24
): PitchContourResult {
  const count = morae.length;
  const safeDrop = Math.max(0, Math.min(dropIndex, count));

  let patternName: PitchPatternName = 'Heiban';
  let patternJapanese = '平板型';

  if (safeDrop === 0) {
    patternName = 'Heiban';
    patternJapanese = '平板型';
  } else if (safeDrop === 1) {
    patternName = 'Atamadaka';
    patternJapanese = '頭高型';
  } else if (safeDrop === count) {
    patternName = 'Odaka';
    patternJapanese = '尾高型';
  } else {
    patternName = 'Nakadaka';
    patternJapanese = '中高型';
  }

  const nodes: PitchMoraNode[] = morae.map((mora, idx) => {
    const moraPos = idx + 1; // 1-indexed mora position
    let level: 'H' | 'L';
    if (safeDrop === 1) {
      level = moraPos === 1 ? 'H' : 'L';
    } else if (safeDrop === 0) {
      level = moraPos === 1 ? 'L' : 'H';
    } else {
      level = moraPos === 1 || moraPos > safeDrop ? 'L' : 'H';
    }

    return {
      mora,
      level,
      isDropMora: safeDrop > 0 && moraPos === safeDrop,
      x: paddingX + idx * stepX,
      y: level === 'H' ? highY : lowY,
    };
  });

  const particleLevel: 'H' | 'L' = safeDrop === 0 ? 'H' : 'L';
  const particleNode = {
    label: 'が',
    level: particleLevel,
    x: paddingX + count * stepX,
    y: particleLevel === 'H' ? highY : lowY,
  };

  const polylinePoints = [...nodes, particleNode]
    .map((pt) => `${pt.x},${pt.y}`)
    .join(' ');

  return {
    patternName,
    patternJapanese,
    nodes,
    particleNode,
    polylinePoints,
  };
}

export function filterLessonsByMode(
  lessons: CuratedLesson[],
  mode: LearningModeId | 'all'
): CuratedLesson[] {
  if (mode === 'all') return lessons;
  return lessons.filter((lesson) => lesson.mode === mode);
}

export function applyLessonProgress(
  lessons: CuratedLesson[],
  lessonId: string,
  newProgress: number
): CuratedLesson[] {
  const clamped = Math.max(0, Math.min(100, Math.round(newProgress)));
  return lessons.map((lesson) => {
    if (lesson.id !== lessonId) return lesson;
    const status =
      clamped >= 100 ? 'completed' : clamped > 0 ? 'in_progress' : 'upcoming';
    return {
      ...lesson,
      progress: clamped,
      status,
    };
  });
}

export function summarizeArchiveProgress(lessons: CuratedLesson[]): {
  completedCount: number;
  totalCount: number;
  averageProgress: number;
} {
  if (lessons.length === 0) {
    return { completedCount: 0, totalCount: 0, averageProgress: 0 };
  }
  const completedCount = lessons.filter((l) => l.status === 'completed').length;
  const totalProgress = lessons.reduce((acc, item) => acc + item.progress, 0);
  return {
    completedCount,
    totalCount: lessons.length,
    averageProgress: Math.round(totalProgress / lessons.length),
  };
}

/**
 * Formats dense single-block Reading translations or romaji summaries into
 * scannable paragraphs. Respects explicit newlines when present, otherwise
 * splits on sentence boundaries and groups sentences cleanly.
 */
export function splitReadableParagraphs(
  text: string,
  targetParagraphCount = 1
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  if (cleaned.includes('\n')) {
    return cleaned
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  if (targetParagraphCount <= 1) {
    return [cleaned];
  }

  // Split on sentence-ending punctuation followed by whitespace (avoiding Mr./No./e.g.)
  const sentences = cleaned
    .split(/(?<=[.!?]["”’」]?)\s+(?=[A-Z"“'‘「])/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return [cleaned];
  }

  if (sentences.length === targetParagraphCount) {
    return sentences;
  }

  // Distribute sentences evenly across min(targetParagraphCount, ceil(len/2)) paragraphs
  const buckets = Math.min(targetParagraphCount, Math.ceil(sentences.length / 2));
  if (buckets <= 1) {
    return [cleaned];
  }

  const grouped: string[] = [];
  let cursor = 0;
  for (let i = 0; i < buckets; i += 1) {
    const remainingSentences = sentences.length - cursor;
    const remainingBuckets = buckets - i;
    const take = Math.ceil(remainingSentences / remainingBuckets);
    grouped.push(sentences.slice(cursor, cursor + take).join(' '));
    cursor += take;
  }
  return grouped;
}

/**
 * Returns explicit paragraph-aligned support text when present and length-matched
 * to `expectedCount`, falling back safely to `splitReadableParagraphs()` for
 * legacy passages that only store block strings.
 */
export function resolveReadingParagraphs(
  explicitParagraphs: string[] | undefined,
  fallbackText: string | undefined,
  expectedCount: number
): string[] {
  if (
    Array.isArray(explicitParagraphs) &&
    explicitParagraphs.length === expectedCount &&
    explicitParagraphs.every((p) => typeof p === 'string' && p.trim().length > 0)
  ) {
    return explicitParagraphs.map((p) => p.trim());
  }
  if (!fallbackText) return [];
  return splitReadableParagraphs(fallbackText, expectedCount);
}

export interface WritingValidationResult {
  valid: boolean;
  japaneseCharCount: number;
  minJapaneseChars: number;
  nonWhitespaceLength: number;
  reason?: string;
}

const JAPANESE_SCRIPT_REGEX = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g;

/**
 * Deterministic client-side input check for Japanese Writing submissions.
 * Applies Unicode NFC and whitespace normalization, rejects empty,
 * whitespace-only, malformed, Latin/ASCII-only, and trivial inputs while
 * honestly clarifying that this checks Japanese script presence and length —
 * not grammar or semantic quality.
 */
export function validateWritingSubmission(
  text: string,
  kind: 'message' | 'paragraph' | 'diary' = 'message'
): WritingValidationResult {
  const trimmed = normalizeWritingInput(text);
  const nonWhitespaceLength = trimmed.replace(/\s+/g, '').length;
  const matches = trimmed.match(JAPANESE_SCRIPT_REGEX) ?? [];
  const japaneseCharCount = matches.length;
  const minJapaneseChars = getWritingMinJapaneseChars(kind);

  if (nonWhitespaceLength === 0) {
    return {
      valid: false,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      reason: 'Write a Japanese response before logging this entry.',
    };
  }

  if (japaneseCharCount === 0) {
    return {
      valid: false,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      reason: 'Please write in Japanese script (Hiragana, Katakana, or Kanji) — Latin/ASCII text alone cannot be logged.',
    };
  }

  if (japaneseCharCount < minJapaneseChars) {
    return {
      valid: false,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      reason: `Include at least ${minJapaneseChars} Japanese characters (${japaneseCharCount}/${minJapaneseChars} entered).`,
    };
  }

  if (japaneseCharCount / nonWhitespaceLength < 0.5) {
    return {
      valid: false,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      reason: 'Most of your entry should be written in Japanese script (Hiragana, Katakana, or Kanji).',
    };
  }

  return {
    valid: true,
    japaneseCharCount,
    minJapaneseChars,
    nonWhitespaceLength,
  };
}
