import { State } from 'ts-fsrs';
import type { LearnerProgress, ReviewProgressEntry } from '../types/adventure';
import type { KanjiEntry, KanjiProgressRecord } from '../types/curriculum';
import { ALL_KANJI, getKanjiByTrack } from '../data/kanji';
import { getTodayIsoDate } from './progression';
import { getCatalogItem, isCatalogItemAlreadyEnrolled } from './reviewCatalog';

export type KanjiLevel = 'N5' | 'N4' | 'N3';

export type KanjiActivityMode =
  | 'char_recognition'
  | 'meaning_recognition'
  | 'reading_recognition'
  | 'onyomi_kunyomi'
  | 'compound_matching'
  | 'sentence_completion'
  | 'stroke_practice'
  | 'timed_challenge'
  | 'level_assessment';

export interface KanjiUnitSummary {
  track: KanjiLevel;
  unitNumber: number;
  unitTitle: string;
  kanji: KanjiEntry[];
  unlocked: boolean;
  studiedCount: number;
  masteredCount: number;
  totalCount: number;
  completionPercent: number;
}

export interface KanjiQuizQuestion {
  id: string;
  kanjiId: string;
  kanjiChar: string;
  mode: KanjiActivityMode;
  badge: string;
  prompt: string;
  japaneseCue: string;
  subCue?: string;
  audioText?: string;
  options: { id: string; label: string; sublabel?: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface DailyKanjiStatus {
  target: number;
  studiedTodayCount: number;
  studiedTodayIds: string[];
  percent: number;
  completed: boolean;
}

/** Deterministic pseudo-random generator (mulberry32) so tests & sessions stay stable when seeded. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getKanjiUnits(track: KanjiLevel): {
  unitNumber: number;
  unitTitle: string;
  kanji: KanjiEntry[];
}[] {
  const entries = getKanjiByTrack(track);
  const grouped = new Map<number, { unitTitle: string; kanji: KanjiEntry[] }>();

  for (const entry of entries) {
    const existing = grouped.get(entry.unitNumber);
    if (existing) {
      existing.kanji.push(entry);
    } else {
      grouped.set(entry.unitNumber, {
        unitTitle: entry.unitTitle,
        kanji: [entry],
      });
    }
  }

  return Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([unitNumber, value]) => ({
      unitNumber,
      unitTitle: value.unitTitle,
      kanji: value.kanji,
    }));
}

/**
 * Unit 1 of each JLPT level is immediately accessible so learners at N5, N4, or N3
 * can begin at their level right away. Unit N+1 unlocks once at least 3 of the 5 Kanji
 * in Unit N have been practiced (attempts >= 1 or masteryLevel >= 1).
 */
export function computeKanjiUnitStatuses(
  track: KanjiLevel,
  kanjiProgress: Record<string, KanjiProgressRecord> = {}
): KanjiUnitSummary[] {
  const rawUnits = getKanjiUnits(track);
  const results: KanjiUnitSummary[] = [];

  for (let i = 0; i < rawUnits.length; i++) {
    const unit = rawUnits[i];
    const studiedCount = unit.kanji.filter((k) => {
      const rec = kanjiProgress[k.id];
      return Boolean(rec && (rec.attempts > 0 || rec.masteryLevel > 0 || rec.traced));
    }).length;

    const masteredCount = unit.kanji.filter((k) => {
      const rec = kanjiProgress[k.id];
      return Boolean(rec && rec.masteryLevel >= 4);
    }).length;

    const prevUnit = i > 0 ? results[i - 1] : null;
    const unlocked =
      i === 0 ||
      Boolean(prevUnit && prevUnit.unlocked && prevUnit.studiedCount >= Math.min(3, prevUnit.totalCount));

    const totalCount = unit.kanji.length;
    const completionPercent =
      totalCount > 0 ? Math.round((studiedCount / totalCount) * 100) : 0;

    results.push({
      track,
      unitNumber: unit.unitNumber,
      unitTitle: unit.unitTitle,
      kanji: unit.kanji,
      unlocked,
      studiedCount,
      masteredCount,
      totalCount,
      completionPercent,
    });
  }

  return results;
}

export function getLevelKanjiStats(
  track: KanjiLevel,
  kanjiProgress: Record<string, KanjiProgressRecord> = {}
): {
  total: number;
  studied: number;
  mastered: number;
  weak: number;
  traced: number;
  percentStudied: number;
} {
  const items = getKanjiByTrack(track);
  let studied = 0;
  let mastered = 0;
  let weak = 0;
  let traced = 0;

  for (const item of items) {
    const rec = kanjiProgress[item.id];
    if (!rec) continue;
    if (rec.attempts > 0 || rec.masteryLevel > 0 || rec.traced) studied += 1;
    if (rec.masteryLevel >= 4) mastered += 1;
    if (rec.traced) traced += 1;
    if (rec.weakCount > 0 && rec.masteryLevel < 4) weak += 1;
  }

  return {
    total: items.length,
    studied,
    mastered,
    weak,
    traced,
    percentStudied: items.length > 0 ? Math.round((studied / items.length) * 100) : 0,
  };
}

export function getWeakKanjiList(
  kanjiProgress: Record<string, KanjiProgressRecord> = {},
  track?: KanjiLevel
): KanjiEntry[] {
  const source = track ? getKanjiByTrack(track) : ALL_KANJI;
  return source
    .filter((entry) => {
      const rec = kanjiProgress[entry.id];
      if (!rec) return false;
      const accuracy = rec.attempts > 0 ? rec.correct / rec.attempts : 1;
      return (rec.weakCount > 0 || accuracy < 0.7) && rec.masteryLevel < 4;
    })
    .sort((a, b) => {
      const ra = kanjiProgress[a.id];
      const rb = kanjiProgress[b.id];
      return (rb?.weakCount ?? 0) - (ra?.weakCount ?? 0);
    });
}

export function getDueKanjiList(
  kanjiProgress: Record<string, KanjiProgressRecord> = {},
  nowIso = new Date().toISOString(),
  track?: KanjiLevel
): KanjiEntry[] {
  const source = track ? getKanjiByTrack(track) : ALL_KANJI;
  return source.filter((entry) => {
    const rec = kanjiProgress[entry.id];
    if (!rec || !rec.nextReviewAt) return false;
    return rec.nextReviewAt <= nowIso;
  });
}

/**
 * Safe, deterministic, idempotent transition from legacy `kanjiProgress` scheduling
 * records into `reviewEntries` for learners whose kanji progress predates FSRS
 * enrollment.
 *
 * Guarantees:
 * - Never mutates inputs and never overwrites an existing FSRS entry.
 * - Never deletes or alters `kanjiProgress` or assessment records.
 * - Never fabricates `reviewHistory`, `reps`, `lapses`, `stability`, or `correctStreak`.
 * - Preserves future `nextReviewAt` dates as `scheduled` (not immediately due) and
 *   marks past/missing schedules as `New` (due for their first real FSRS review).
 */
export function migrateLegacyKanjiScheduleToFsrs(
  reviewEntries: Record<string, ReviewProgressEntry>,
  kanjiProgress: Record<string, KanjiProgressRecord> | undefined,
  now = new Date()
): {
  reviewEntries: Record<string, ReviewProgressEntry>;
  migratedCount: number;
  migratedIds: string[];
} {
  if (!kanjiProgress || typeof kanjiProgress !== 'object') {
    return { reviewEntries, migratedCount: 0, migratedIds: [] };
  }

  let nextEntries: Record<string, ReviewProgressEntry> | null = null;
  const migratedIds: string[] = [];
  const nowMs = now.getTime();
  const nowIso = now.toISOString();

  for (const [kanjiId, rec] of Object.entries(kanjiProgress)) {
    if (!rec || typeof rec !== 'object') continue;
    const isEligible =
      rec.attempts > 0 ||
      rec.masteryLevel > 0 ||
      (typeof rec.nextReviewAt === 'string' && Number.isFinite(Date.parse(rec.nextReviewAt)));
    if (!isEligible) continue;

    const catalogId = `kanji:${kanjiId}`;
    const catalogItem = getCatalogItem(catalogId);
    if (!catalogItem) continue;

    const targetMap = nextEntries ?? reviewEntries;
    if (isCatalogItemAlreadyEnrolled(catalogItem, targetMap)) {
      continue;
    }

    const lastPracticedMs =
      typeof rec.lastPracticedAt === 'string' ? Date.parse(rec.lastPracticedAt) : NaN;
    const lastPracticedIso = Number.isFinite(lastPracticedMs)
      ? new Date(lastPracticedMs).toISOString()
      : null;

    const dueMs =
      typeof rec.nextReviewAt === 'string' ? Date.parse(rec.nextReviewAt) : NaN;
    const hasFutureSchedule = Number.isFinite(dueMs) && dueMs > nowMs;

    const migratedEntry: ReviewProgressEntry = hasFutureSchedule
      ? {
          itemId: catalogId,
          // Honest initial strength: do not fabricate FSRS stability/mastery from legacy counts
          strength: 1,
          needsReview: false,
          lastReviewedAt: lastPracticedIso,
          correctStreak: 0,
          fsrs: {
            due: new Date(dueMs).toISOString(),
            stability: 0,
            difficulty: 0,
            scheduled_days: Math.max(
              1,
              Math.round(
                (dueMs - (Number.isFinite(lastPracticedMs) ? lastPracticedMs : nowMs)) /
                  86_400_000
              )
            ),
            learning_steps: 0,
            // Honest reps=0 so FSRS retrievability/accuracy is never fabricated
            reps: 0,
            lapses: 0,
            state: State.Review,
            last_review: lastPracticedIso,
          },
          contentType: 'kanji',
          jlptLevel: catalogItem.jlptLevel,
          enrolledAt: lastPracticedIso ?? nowIso,
        }
      : {
          itemId: catalogId,
          strength: 1,
          needsReview: true,
          lastReviewedAt: lastPracticedIso,
          correctStreak: 0,
          fsrs: {
            due: Number.isFinite(dueMs) ? new Date(dueMs).toISOString() : nowIso,
            stability: 0,
            difficulty: 0,
            scheduled_days: 0,
            learning_steps: 0,
            reps: 0,
            lapses: 0,
            state: State.New,
            last_review: lastPracticedIso,
          },
          contentType: 'kanji',
          jlptLevel: catalogItem.jlptLevel,
          enrolledAt: lastPracticedIso ?? nowIso,
        };

    if (!nextEntries) {
      nextEntries = { ...reviewEntries };
    }
    nextEntries[catalogId] = migratedEntry;
    migratedIds.push(catalogId);
  }

  return {
    reviewEntries: nextEntries ?? reviewEntries,
    migratedCount: migratedIds.length,
    migratedIds,
  };
}

export function getDailyKanjiStatus(
  progress: LearnerProgress,
  todayIso = getTodayIsoDate()
): DailyKanjiStatus {
  const mastery = progress.skillMastery;
  const target = Math.max(1, Math.min(20, mastery?.dailyKanjiTarget ?? 5));
  const isToday = mastery?.dailyKanjiDate === todayIso;
  const studiedTodayIds =
    isToday && Array.isArray(mastery?.dailyKanjiIds) ? mastery.dailyKanjiIds : [];
  const studiedTodayCount = studiedTodayIds.length;
  const percent = Math.min(100, Math.round((studiedTodayCount / target) * 100));

  return {
    target,
    studiedTodayCount,
    studiedTodayIds,
    percent,
    completed: studiedTodayCount >= target,
  };
}

function formatPrimaryReading(k: KanjiEntry): string {
  const on = k.onyomi[0];
  const kun = k.kunyomi[0];
  if (on && kun) return `${on} / ${kun}`;
  return on || kun || k.audioText;
}

function pickDistractors<T>(
  all: T[],
  excludePredicate: (item: T) => boolean,
  count: number,
  rand: () => number
): T[] {
  const candidates = all.filter((item) => !excludePredicate(item));
  return seededShuffle(candidates, rand).slice(0, count);
}

function pickUniqueDistractors<T>(
  all: T[],
  excludePredicate: (item: T) => boolean,
  getKey: (item: T) => string,
  count: number,
  rand: () => number
): T[] {
  const candidates = seededShuffle(
    all.filter((item) => !excludePredicate(item)),
    rand
  );
  const seenKeys = new Set<string>();
  const picked: T[] = [];
  for (const item of candidates) {
    const key = getKey(item).trim().toLowerCase();
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    picked.push(item);
    if (picked.length >= count) break;
  }
  return picked;
}

function buildQuestionForMode(
  mode: Exclude<KanjiActivityMode, 'timed_challenge' | 'level_assessment'>,
  target: KanjiEntry,
  distractorPool: KanjiEntry[],
  rand: () => number,
  index: number
): KanjiQuizQuestion {
  const fallbackPool = distractorPool.length >= 6 ? distractorPool : ALL_KANJI;

  if (mode === 'char_recognition') {
    const others = pickUniqueDistractors(
      fallbackPool,
      (k) => k.id === target.id || k.meaning === target.meaning,
      (k) => k.character,
      3,
      rand
    );
    const options = seededShuffle([target, ...others], rand).map((k) => ({
      id: k.id,
      label: k.character,
      sublabel: `${k.strokes} strokes`,
    }));
    return {
      id: `q-char-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: 'Character Recognition',
      prompt: `Select the Kanji that means "${target.meaning}".`,
      japaneseCue: target.meanings.slice(0, 3).join(' · '),
      subCue: `Radical hint: ${target.radical.symbol} (${target.radical.meaning})`,
      audioText: target.audioText,
      options,
      correctOptionId: target.id,
      explanation: `${target.character} means "${target.meaning}" (${formatPrimaryReading(target)}). ${target.radicalHint}`,
    };
  }

  if (mode === 'meaning_recognition') {
    const others = pickUniqueDistractors(
      fallbackPool,
      (k) => k.id === target.id || k.meaning === target.meaning,
      (k) => k.meaning,
      3,
      rand
    );
    const options = seededShuffle([target, ...others], rand).map((k) => ({
      id: k.id,
      label: k.meaning,
      sublabel: k.meanings.slice(1, 3).join(', ') || undefined,
    }));
    return {
      id: `q-mean-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: 'Meaning Recognition',
      prompt: 'What is the core meaning of this Kanji?',
      japaneseCue: target.character,
      subCue: `Radical: ${target.radical.symbol} (${target.radical.name}) · ${target.strokes} strokes`,
      audioText: target.audioText,
      options,
      correctOptionId: target.id,
      explanation: `${target.character} means "${target.meaning}". Example compound: ${target.compounds[0]?.word} (${target.compounds[0]?.reading}) = ${target.compounds[0]?.meaning}.`,
    };
  }

  if (mode === 'reading_recognition') {
    const targetReading = formatPrimaryReading(target);
    const others = pickUniqueDistractors(
      fallbackPool,
      (k) => k.id === target.id || formatPrimaryReading(k) === targetReading,
      (k) => formatPrimaryReading(k),
      3,
      rand
    );
    const options = seededShuffle([target, ...others], rand).map((k) => ({
      id: k.id,
      label: formatPrimaryReading(k),
    }));
    return {
      id: `q-read-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: 'Reading Recognition',
      prompt: `Choose the standard reading pair (On / Kun) for "${target.character}".`,
      japaneseCue: target.character,
      subCue: `Meaning: ${target.meaning}`,
      audioText: target.audioText,
      options,
      correctOptionId: target.id,
      explanation: `${target.character} ("${target.meaning}") has On’yomi ${target.onyomi.join('・') || '—'} and Kun’yomi ${target.kunyomi.join('・') || '—'}.`,
    };
  }

  if (mode === 'onyomi_kunyomi') {
    const askOnyomi = target.onyomi.length > 0 && (target.kunyomi.length === 0 || index % 2 === 0);
    const correctReading = askOnyomi ? target.onyomi[0] : target.kunyomi[0];
    const readingLabel = askOnyomi ? 'On’yomi (Chinese-origin reading)' : 'Kun’yomi (native Japanese reading)';

    const distractors = pickUniqueDistractors(
      fallbackPool,
      (k) => {
        if (k.id === target.id) return true;
        const val = askOnyomi ? k.onyomi[0] : k.kunyomi[0];
        return !val || val === correctReading;
      },
      (k) => (askOnyomi ? k.onyomi[0] : k.kunyomi[0]) ?? '',
      3,
      rand
    );

    const options = seededShuffle(
      [
        { id: target.id, label: correctReading },
        ...distractors.map((k) => ({
          id: k.id,
          label: askOnyomi ? k.onyomi[0] : k.kunyomi[0],
        })),
      ],
      rand
    );

    return {
      id: `q-onkun-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: askOnyomi ? 'On’yomi Drill' : 'Kun’yomi Drill',
      prompt: `Select the ${readingLabel} for "${target.character}" (${target.meaning}).`,
      japaneseCue: target.character,
      subCue: askOnyomi
        ? `Used in compounds like ${target.compounds[0]?.word ?? target.character}`
        : `Native reading for "${target.meaning}"`,
      audioText: target.audioText,
      options,
      correctOptionId: target.id,
      explanation: `${target.character}: On’yomi is ${target.onyomi.join('・') || 'none'} and Kun’yomi is ${target.kunyomi.join('・') || 'none'}.`,
    };
  }

  if (mode === 'compound_matching') {
    const primaryCompound = target.compounds[0];
    const others = pickUniqueDistractors(
      fallbackPool,
      (k) =>
        k.id === target.id ||
        !k.compounds[0] ||
        k.compounds[0].meaning.trim().toLowerCase() ===
          primaryCompound.meaning.trim().toLowerCase() ||
        k.compounds[0].word === primaryCompound.word,
      (k) => k.compounds[0]?.meaning ?? '',
      3,
      rand
    );
    const options = seededShuffle([target, ...others], rand).map((k) => ({
      id: k.id,
      label: k.compounds[0].meaning,
      sublabel: k.compounds[0].reading,
    }));

    return {
      id: `q-comp-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: 'Compound Matching',
      prompt: `What does the compound word "${primaryCompound.word}" mean?`,
      japaneseCue: primaryCompound.word,
      subCue: `Features Kanji ${target.character} (${target.meaning})`,
      audioText: primaryCompound.word,
      options,
      correctOptionId: target.id,
      explanation: `${primaryCompound.word} (${primaryCompound.reading} / ${primaryCompound.romaji}) means "${primaryCompound.meaning}".`,
    };
  }

  if (mode === 'sentence_completion') {
    const sentence = target.exampleSentence;
    const blanked = sentence.japanese.includes(target.character)
      ? sentence.japanese.replace(target.character, '［ ？ ］')
      : `${sentence.japanese}（［ ？ ］）`;

    const others = pickDistractors(
      fallbackPool,
      (k) => k.id === target.id || k.character === target.character,
      3,
      rand
    );

    const options = seededShuffle([target, ...others], rand).map((k) => ({
      id: k.id,
      label: k.character,
      sublabel: k.meaning,
    }));

    return {
      id: `q-sent-${target.id}-${index}`,
      kanjiId: target.id,
      kanjiChar: target.character,
      mode,
      badge: 'Sentence Completion',
      prompt: `Choose the Kanji that completes this sentence: "${sentence.english}"`,
      japaneseCue: blanked,
      subCue: `${sentence.furigana} · ${sentence.romaji}`,
      audioText: sentence.japanese,
      options,
      correctOptionId: target.id,
      explanation: `Full sentence: ${sentence.japanese} (${sentence.english}). "${target.character}" means ${target.meaning}.`,
    };
  }

  // stroke_practice mode: verified stroke count + first-stroke ordering check
  const correctStrokes = target.strokes;
  const candidateCounts = new Set<number>([correctStrokes]);
  const offsets = [-2, -1, 1, 2, 3, -3];
  for (const offset of seededShuffle(offsets, rand)) {
    const val = correctStrokes + offset;
    if (val >= 1 && val <= 24) {
      candidateCounts.add(val);
    }
    if (candidateCounts.size === 4) break;
  }

  const options = seededShuffle(Array.from(candidateCounts), rand).map((n) => ({
    id: `strokes-${n}`,
    label: `${n} ${n === 1 ? 'stroke' : 'strokes'}`,
  }));

  return {
    id: `q-stroke-${target.id}-${index}`,
    kanjiId: target.id,
    kanjiChar: target.character,
    mode: 'stroke_practice',
    badge: 'Stroke Count & Order',
    prompt: `How many standard strokes are used to write "${target.character}" (${target.meaning})?`,
    japaneseCue: target.character,
    subCue: `Opening rule: ${target.strokeSteps[0]}`,
    audioText: target.audioText,
    options,
    correctOptionId: `strokes-${correctStrokes}`,
    explanation: `${target.character} has exactly ${correctStrokes} standard strokes. First stroke: ${target.strokeSteps[0]}`,
  };
}

export function buildKanjiQuizQuestions(
  mode: KanjiActivityMode,
  pool: KanjiEntry[],
  count = 8,
  seed = Date.now()
): KanjiQuizQuestion[] {
  const safePool = pool.length > 0 ? pool : ALL_KANJI;
  const rand = mulberry32(seed);
  const shuffled = seededShuffle(safePool, rand);
  const selected: KanjiEntry[] = [];

  for (let i = 0; i < count; i++) {
    selected.push(shuffled[i % shuffled.length]);
  }

  const mixedModes: Exclude<KanjiActivityMode, 'timed_challenge' | 'level_assessment'>[] = [
    'char_recognition',
    'meaning_recognition',
    'reading_recognition',
    'onyomi_kunyomi',
    'compound_matching',
    'sentence_completion',
    'stroke_practice',
  ];

  const examModes: Exclude<KanjiActivityMode, 'timed_challenge' | 'level_assessment'>[] = [
    'meaning_recognition',
    'reading_recognition',
    'compound_matching',
    'sentence_completion',
    'onyomi_kunyomi',
    'char_recognition',
    'stroke_practice',
  ];

  return selected.map((target, idx) => {
    const resolvedMode =
      mode === 'timed_challenge'
        ? mixedModes[idx % mixedModes.length]
        : mode === 'level_assessment'
          ? examModes[idx % examModes.length]
          : mode;

    return buildQuestionForMode(resolvedMode, target, safePool, rand, idx);
  });
}
