import type { KanjiEntry } from '../types/curriculum';

const SVG_PATH_DATA_RE = /^[MLHVCSQTAZmlhvcsqtaz0-9.,\s+-]+$/;
const HAS_MOVE_CMD_RE = /^[Mm]\s*[-+]?[0-9]*\.?[0-9]+[\s,]+[-+]?[0-9]*\.?[0-9]+/;

export interface KanjiVgValidationResult {
  valid: boolean;
  strokeCount: number;
  errors: string[];
}

export interface KanjiStrokeCoverageReport {
  totalKanji: number;
  coveredCount: number;
  missingCount: number;
  coveragePercent: number;
  missingCharacters: string[];
  extraCharacters: string[];
}

/**
 * Extracts ordered SVG stroke `d` attributes from an official KanjiVG SVG document.
 * Matches only `<path ... d="...">` elements inside the KanjiVG glyph SVG in source order.
 */
export function extractKanjiVgPathsFromSvg(svgText: string): string[] {
  const paths: string[] = [];
  const pathTagRe = /<path\b[^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = pathTagRe.exec(svgText)) !== null) {
    const tag = match[0];
    const dMatch = tag.match(/\bd="([^"]+)"/i) ?? tag.match(/\bd='([^']+)'/i);
    if (!dMatch) continue;
    const d = dMatch[1].trim().replace(/\s+/g, ' ');
    if (d.length > 0) {
      paths.push(d);
    }
  }

  return paths;
}

/**
 * Converts a Unicode character to its 5-digit lowercase hex KanjiVG filename stem.
 */
export function kanjiCharToKanjiVgHex(character: string): string {
  const codePoint = character.codePointAt(0);
  if (codePoint === undefined) {
    throw new Error('Cannot convert empty string to KanjiVG code point.');
  }
  return codePoint.toString(16).padStart(5, '0');
}

/**
 * Validates a Kanji stroke-path array for format safety, non-empty commands,
 * starting move command, and optional exact Joyo stroke-count match.
 */
export function validateKanjiStrokePaths(
  paths: readonly string[],
  expectedStrokeCount?: number
): KanjiVgValidationResult {
  const errors: string[] = [];

  if (!Array.isArray(paths) || paths.length === 0) {
    return { valid: false, strokeCount: 0, errors: ['Stroke path list must be non-empty.'] };
  }

  if (
    typeof expectedStrokeCount === 'number' &&
    paths.length !== expectedStrokeCount
  ) {
    errors.push(
      `Stroke count mismatch: found ${paths.length}, expected ${expectedStrokeCount}.`
    );
  }

  paths.forEach((d, idx) => {
    if (typeof d !== 'string' || d.trim().length < 4) {
      errors.push(`Stroke #${idx + 1} is empty or too short.`);
      return;
    }
    const trimmed = d.trim();
    if (!SVG_PATH_DATA_RE.test(trimmed)) {
      errors.push(`Stroke #${idx + 1} contains invalid SVG path characters.`);
    }
    if (!HAS_MOVE_CMD_RE.test(trimmed)) {
      errors.push(`Stroke #${idx + 1} does not start with a valid M/m move command.`);
    }
  });

  return {
    valid: errors.length === 0,
    strokeCount: paths.length,
    errors,
  };
}

/**
 * Computes honest KanjiVG vector coverage across a Kanji curriculum list,
 * explicitly tracking missing characters that fall back to Guided Sequence mode.
 */
export function getKanjiStrokeCoverage(
  kanjiList: readonly Pick<KanjiEntry, 'character'>[],
  strokePaths: Record<string, readonly string[]>
): KanjiStrokeCoverageReport {
  const kanjiChars = new Set(kanjiList.map((k) => k.character));
  const missingCharacters: string[] = [];
  let coveredCount = 0;

  for (const entry of kanjiList) {
    const paths = strokePaths[entry.character];
    if (Array.isArray(paths) && paths.length > 0) {
      coveredCount += 1;
    } else {
      missingCharacters.push(entry.character);
    }
  }

  const extraCharacters = Object.keys(strokePaths).filter(
    (ch) => !kanjiChars.has(ch)
  );
  const totalKanji = kanjiList.length;
  const coveragePercent =
    totalKanji > 0 ? Math.round((coveredCount / totalKanji) * 100) : 0;

  return {
    totalKanji,
    coveredCount,
    missingCount: missingCharacters.length,
    coveragePercent,
    missingCharacters,
    extraCharacters,
  };
}
