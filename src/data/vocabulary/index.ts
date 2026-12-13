import type { JlptTrack } from '../../types/adventure';
import type { VocabEntry } from '../../types/curriculum';
import { FOUNDATION_VOCABULARY } from './foundation';
import { N5_VOCABULARY } from './n5';
import { N4_VOCABULARY } from './n4';
import { N3_VOCABULARY } from './n3';

export { FOUNDATION_VOCABULARY, N5_VOCABULARY, N4_VOCABULARY, N3_VOCABULARY };

export const ALL_VOCABULARY: VocabEntry[] = [
  ...FOUNDATION_VOCABULARY,
  ...N5_VOCABULARY,
  ...N4_VOCABULARY,
  ...N3_VOCABULARY,
];

export function getVocabularyByTrack(track: JlptTrack | 'All'): VocabEntry[] {
  if (track === 'All') return ALL_VOCABULARY;
  return ALL_VOCABULARY.filter((item) => item.track === track);
}
