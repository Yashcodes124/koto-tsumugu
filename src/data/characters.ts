import type { CharacterId, CharacterProfile } from '../types/adventure';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  mochi: {
    id: 'mochi',
    name: 'Mochi',
    japaneseName: 'モチ',
    role: 'Adventure Companion',
    homeRegion: 'All Across Japan',
    accentColor: '#E5484D',
    softBg: '#FFF1F2',
    greetingLine:
      'Konnichiwa! Ready for today’s journey? Even five minutes of Japanese moves us closer to the summit.',
    correctLines: [
      'Sugoi! You spotted that right away!',
      'Yatta! Your ear for Japanese is getting sharper!',
      'Spot on! Let’s keep this momentum going.',
      'Kanpeki! That sounded completely natural.',
    ],
    encourageLines: [
      'Almost there! Take a quick peek at the hint and try again — you’ve got this.',
      'Good try! Mistakes are how our brains lock in new Japanese patterns.',
      'No rush at all! Listen once more and see how the pieces fit together.',
    ],
    celebrateLine:
      'Omedetou! Lesson complete! Look how far you have traveled across Japan today!',
  },
  hana: {
    id: 'hana',
    name: 'Hana',
    japaneseName: 'ハナ',
    role: 'Harbor Baker & Market Host',
    homeRegion: 'Hiragana Harbor & Katakana Market',
    accentColor: '#0284C7',
    softBg: '#F0F9FF',
    greetingLine:
      'Irasshaimase! Welcome to the harbor boardwalk — let’s read the market signs and greet our neighbors.',
    correctLines: [
      'Subarashii! You read that like a local!',
      'Lovely pronunciation! Have a warm melon-pan on the house.',
      'You nailed it! Ready for the next stall?',
    ],
    encourageLines: [
      'Take a breath and sound it out syllable by syllable.',
      'Close one! Look closely at the curve of the character.',
    ],
    celebrateLine:
      'Wonderful work at the harbor! Everyone on the boardwalk already knows your name.',
  },
  ren: {
    id: 'ren',
    name: 'Ren',
    japaneseName: 'レン',
    role: 'Lantern Maker & Storyteller',
    homeRegion: 'Foundation Village & N5 Sakura District',
    accentColor: '#DB2777',
    softBg: '#FDF2F8',
    greetingLine:
      'Welcome under the cherry blossoms. Think of particles like glowing knots that hold every Japanese sentence together.',
    correctLines: [
      'Crisp and clear! That sentence flows beautifully.',
      'Exactly right — notice how the particle points to the role of the word.',
      'Well crafted! That is natural everyday Japanese.',
    ],
    encourageLines: [
      'Check which word is the topic or action target — particles always follow the word they mark.',
      'Not quite yet! Try placing the verb at the very end of the sentence.',
    ],
    celebrateLine:
      'Splendid! Your sentences are lighting up the Sakura District like evening lanterns.',
  },
  sora: {
    id: 'sora',
    name: 'Sora',
    japaneseName: 'ソラ',
    role: 'Mountain Trail Guide',
    homeRegion: 'N4 Kyoto & N3 Mountain Journey',
    accentColor: '#16A34A',
    softBg: '#ECFDF3',
    greetingLine:
      'The Kyoto temple steps and mountain trails await ahead. Master Foundation and N5, and I’ll guide you up the ridge!',
    correctLines: [
      'Steady footing! You are climbing fast.',
      'Impressive clarity — that’s real travel Japanese.',
    ],
    encourageLines: [
      'Every climb takes patience. Let’s examine that nuance together.',
    ],
    celebrateLine:
      'What a view from the trail! You are building real fluency step by step.',
  },
};

export function pickCharacterLine(lines: string[], seedIndex: number): string {
  if (lines.length === 0) return '';
  return lines[Math.abs(seedIndex) % lines.length];
}
