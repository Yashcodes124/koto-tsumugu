import type { JlptTrack } from '../../types/adventure';
import type { GrammarEntry } from '../../types/curriculum';
import { FOUNDATION_GRAMMAR } from './foundation';
import { N5_GRAMMAR } from './n5';
import { N4_GRAMMAR } from './n4';
import { N3_GRAMMAR } from './n3';

export { FOUNDATION_GRAMMAR, N5_GRAMMAR, N4_GRAMMAR, N3_GRAMMAR };

export const ALL_GRAMMAR: GrammarEntry[] = [
  ...FOUNDATION_GRAMMAR,
  ...N5_GRAMMAR,
  ...N4_GRAMMAR,
  ...N3_GRAMMAR,
];

export function getGrammarByTrack(track: JlptTrack | 'All'): GrammarEntry[] {
  if (track === 'All') return ALL_GRAMMAR;
  return ALL_GRAMMAR.filter((item) => item.track === track);
}
