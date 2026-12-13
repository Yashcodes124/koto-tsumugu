import type { KanjiEntry } from '../../types/curriculum';
import { N5_KANJI } from './n5';
import { N4_KANJI } from './n4';
import { N3_KANJI } from './n3';

export { N5_KANJI, N4_KANJI, N3_KANJI };

export const ALL_KANJI: KanjiEntry[] = [
  ...N5_KANJI,
  ...N4_KANJI,
  ...N3_KANJI,
];

export function getKanjiByTrack(track: 'All' | 'N5' | 'N4' | 'N3'): KanjiEntry[] {
  if (track === 'All') return ALL_KANJI;
  return ALL_KANJI.filter((item) => item.track === track);
}
