import { ALL_GRAMMAR } from '../data/grammar';
import { ALL_HIRAGANA } from '../data/kana/hiragana';
import { ALL_KATAKANA } from '../data/kana/katakana';
import { ALL_KANJI } from '../data/kanji';
import { LESSONS } from '../data/curriculum';
import { ALL_VOCABULARY } from '../data/vocabulary';
import type {
  JlptTrack,
  LessonReviewSeed,
  ReviewContentType,
  ReviewProgressEntry,
} from '../types/adventure';

export interface ReviewCatalogItem {
  id: string;
  contentType: ReviewContentType;
  categoryLabel: string;
  jlptLevel: JlptTrack;
  japanese: string;
  reading?: string;
  romaji: string;
  english: string;
  exampleSentence: string;
  exampleEnglish: string;
  audioText: string;
  lessonId?: string;
  sourceId: string;
}

function mapSeedCategoryToContentType(
  category: LessonReviewSeed['category']
): ReviewContentType {
  if (category === 'hiragana' || category === 'katakana') return 'kana';
  if (category === 'grammar' || category === 'particle') return 'grammar';
  if (category === 'kanji') return 'kanji';
  return 'vocabulary';
}

function normalizeJapaneseKey(value: string): string {
  return value.replace(/[\s〜~・。、「」]/g, '').trim();
}

const catalogItems: ReviewCatalogItem[] = [];
const seenIds = new Set<string>();

// 1. Lesson-seeded items (preserving legacy seed IDs like 'rev-umi', 'rev-konnichiwa')
for (const lesson of LESSONS) {
  for (const seed of lesson.reviewSeeds) {
    if (seenIds.has(seed.id)) continue;
    seenIds.add(seed.id);
    catalogItems.push({
      id: seed.id,
      contentType: mapSeedCategoryToContentType(seed.category),
      categoryLabel: seed.category,
      jlptLevel: lesson.track,
      japanese: seed.japanese,
      romaji: seed.romaji,
      english: seed.english,
      exampleSentence: seed.exampleSentence,
      exampleEnglish: seed.exampleEnglish,
      audioText: seed.japanese,
      lessonId: lesson.id,
      sourceId: seed.id,
    });
  }
}

// 2. Vocabulary bank (Foundation -> N3)
for (const vocab of ALL_VOCABULARY) {
  const id = `vocab:${vocab.id}`;
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  catalogItems.push({
    id,
    contentType: 'vocabulary',
    categoryLabel: vocab.topic,
    jlptLevel: vocab.track,
    japanese: vocab.japanese,
    reading: vocab.reading,
    romaji: vocab.romaji,
    english: vocab.english,
    exampleSentence: vocab.exampleSentence,
    exampleEnglish: vocab.exampleEnglish,
    audioText: vocab.audioText || vocab.japanese,
    sourceId: vocab.id,
  });
}

// 3. Grammar bank (Foundation -> N3)
for (const grammar of ALL_GRAMMAR) {
  const id = `grammar:${grammar.id}`;
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  const firstExample = grammar.examples[0];
  catalogItems.push({
    id,
    contentType: 'grammar',
    categoryLabel: 'grammar',
    jlptLevel: grammar.track,
    japanese: grammar.pattern,
    reading: grammar.formation,
    romaji: firstExample?.romaji || grammar.formation,
    english: grammar.meaning,
    exampleSentence: firstExample?.japanese || grammar.pattern,
    exampleEnglish: firstExample?.english || grammar.explanation,
    audioText: firstExample?.japanese || grammar.pattern,
    sourceId: grammar.id,
  });
}

// 4. Kanji bank (N5 -> N3)
for (const kanji of ALL_KANJI) {
  const id = `kanji:${kanji.id}`;
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  const readings = [
    kanji.onyomi.length > 0 ? `On: ${kanji.onyomi.join('・')}` : '',
    kanji.kunyomi.length > 0 ? `Kun: ${kanji.kunyomi.join('・')}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  catalogItems.push({
    id,
    contentType: 'kanji',
    categoryLabel: kanji.unitTitle,
    jlptLevel: kanji.track,
    japanese: kanji.character,
    reading: readings,
    romaji: kanji.compounds[0]?.romaji || kanji.meaning,
    english: kanji.meanings.join(', '),
    exampleSentence: kanji.exampleSentence.japanese,
    exampleEnglish: kanji.exampleSentence.english,
    audioText: kanji.audioText || kanji.exampleSentence.japanese,
    sourceId: kanji.id,
  });
}

// 5. Kana bank (Hiragana + Katakana)
for (const kana of [...ALL_HIRAGANA, ...ALL_KATAKANA]) {
  const id = `kana:${kana.id}`;
  if (seenIds.has(id)) continue;
  seenIds.add(id);
  catalogItems.push({
    id,
    contentType: 'kana',
    categoryLabel: kana.script,
    jlptLevel: 'Foundation',
    japanese: kana.char,
    reading: `${kana.script} · ${kana.category}`,
    romaji: kana.romaji,
    english: `${kana.script === 'hiragana' ? 'Hiragana' : 'Katakana'} "${kana.romaji}" — ${kana.mnemonic}`,
    exampleSentence: `${kana.exampleWord.japanese} (${kana.exampleWord.romaji})`,
    exampleEnglish: kana.exampleWord.english,
    audioText: kana.audioText || kana.char,
    sourceId: kana.id,
  });
}

export const REVIEW_CATALOG: ReviewCatalogItem[] = catalogItems;

export const REVIEW_CATALOG_MAP: Map<string, ReviewCatalogItem> = new Map(
  REVIEW_CATALOG.map((item) => [item.id, item])
);

export function getCatalogItem(itemId: string): ReviewCatalogItem | undefined {
  return REVIEW_CATALOG_MAP.get(itemId);
}

export function getCatalogItemsByDomain(
  contentType: ReviewContentType | 'all',
  track: JlptTrack | 'All' = 'All'
): ReviewCatalogItem[] {
  return REVIEW_CATALOG.filter((item) => {
    const typeMatches =
      contentType === 'all' || item.contentType === contentType;
    const trackMatches = track === 'All' || item.jlptLevel === track;
    return typeMatches && trackMatches;
  });
}

/**
 * Checks whether a catalog item is already represented inside `existingEntries`
 * by exact itemId OR by matching normalized Japanese prompt within the same
 * content domain (preventing duplicate cards across lesson seeds & domain banks).
 */
export function isCatalogItemAlreadyEnrolled(
  candidate: ReviewCatalogItem,
  existingEntries: Record<string, ReviewProgressEntry>
): boolean {
  if (existingEntries[candidate.id]) {
    return true;
  }
  const targetKey = normalizeJapaneseKey(candidate.japanese);
  if (!targetKey) return false;

  for (const existingId of Object.keys(existingEntries)) {
    const existingItem = REVIEW_CATALOG_MAP.get(existingId);
    if (!existingItem) continue;
    if (normalizeJapaneseKey(existingItem.japanese) !== targetKey) continue;
    const candidateSenses = candidate.english
      .split('/')
      .map((s) => s.trim().toLowerCase());
    const existingSenses = existingItem.english
      .split('/')
      .map((s) => s.trim().toLowerCase());
    const sharesMeaning = candidateSenses.some((sense) =>
      existingSenses.includes(sense)
    );
    if (
      existingItem.contentType === candidate.contentType ||
      (existingItem.lessonId && sharesMeaning)
    ) {
      return true;
    }
  }
  return false;
}
