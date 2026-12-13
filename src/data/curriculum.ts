import type {
  AchievementDefinition,
  LessonDefinition,
  LessonReviewSeed,
  WorldRegion,
} from '../types/adventure';
import { GENERATED_ASSETS } from './assets';
import { FOUNDATION_LESSONS } from './curriculum/foundation';
import { N5_LESSONS } from './curriculum/n5';
import { N4_LESSONS } from './curriculum/n4';
import { N3_LESSONS } from './curriculum/n3';

export const LESSONS: LessonDefinition[] = [
  ...FOUNDATION_LESSONS,
  ...N5_LESSONS,
  ...N4_LESSONS,
  ...N3_LESSONS,
];

function lessonIdsForRegion(regionId: WorldRegion['id']): string[] {
  return LESSONS.filter((l) => l.regionId === regionId)
    .sort((a, b) => a.order - b.order)
    .map((l) => l.id);
}

export const WORLD_REGIONS: WorldRegion[] = [
  {
    id: 'hiragana-harbor',
    name: 'Hiragana Harbor',
    japaneseName: 'ひらがな港',
    track: 'Foundation',
    tagline: 'Sunlit docks, Hiragana sounds, mora rhythm, greetings, and time',
    description:
      'Begin your journey along the sparkling harbor boardwalk. Master Hiragana fundamentals, daily greetings, long vowels, small っ pauses, and telling time.',
    guideCharacter: 'hana',
    mapX: 16,
    mapY: 75,
    accentHex: '#0284C7',
    sceneImage: GENERATED_ASSETS.envHarborMarket,
    icon: 'lighthouse',
    lessonIds: lessonIdsForRegion('hiragana-harbor'),
  },
  {
    id: 'katakana-market',
    name: 'Katakana Market',
    japaneseName: 'カタカナ市場',
    track: 'Foundation',
    tagline: 'Lantern-lit stalls, Katakana menus, introductions, and polite exchanges',
    description:
      'Stroll beneath glowing paper lanterns to decode Katakana loanwords, introduce yourself warmly, and handle everyday market conversations.',
    guideCharacter: 'ren',
    mapX: 40,
    mapY: 63,
    accentHex: '#E5484D',
    sceneImage: GENERATED_ASSETS.envHarborMarket,
    icon: 'lantern',
    lessonIds: lessonIdsForRegion('katakana-market'),
  },
  {
    id: 'foundation-village',
    name: 'Foundation Village',
    japaneseName: 'はじまりの里',
    track: 'Foundation',
    tagline: 'Riverside stone bridges, core vocabulary, first particles, and verbs',
    description:
      'Cross the quiet river into Foundation Village to gather essential everyday vocabulary, basic sentence patterns, particles, and polite verbs & adjectives.',
    guideCharacter: 'mochi',
    mapX: 61,
    mapY: 57,
    accentHex: '#16A34A',
    sceneImage: GENERATED_ASSETS.envSakuraVillage,
    icon: 'matcha',
    lessonIds: lessonIdsForRegion('foundation-village'),
  },
  {
    id: 'n5-sakura-district',
    name: 'N5 Sakura District',
    japaneseName: 'N5 さくら町',
    track: 'N5',
    tagline: 'Complete 8-lesson JLPT N5 path: particles, て-form, counters, and N5 Kanji',
    description:
      'Walk beneath drifting cherry blossoms to master N5 particles, verb & adjective conjugations, counters, existence verbs, starter Kanji, and comprehension.',
    guideCharacter: 'sora',
    mapX: 49,
    mapY: 34,
    accentHex: '#DB2777',
    sceneImage: GENERATED_ASSETS.envSakuraVillage,
    icon: 'blossom',
    lessonIds: lessonIdsForRegion('n5-sakura-district'),
  },
  {
    id: 'n4-kyoto',
    name: 'N4 Kyoto',
    japaneseName: 'N4 京都',
    track: 'N4',
    tagline: 'Complete 8-lesson JLPT N4 path: permissions, conditionals, favors, and Keigo',
    description:
      'Climb the vermilion maple paths of Kyoto to master て-form permissions, intentions, quotations, potential/passive verbs, conditionals, favors, and N4 dialogues.',
    guideCharacter: 'hana',
    mapX: 67,
    mapY: 29,
    accentHex: '#D97706',
    sceneImage: GENERATED_ASSETS.envKyotoMountain,
    icon: 'pagoda',
    lessonIds: lessonIdsForRegion('n4-kyoto'),
  },
  {
    id: 'n3-mountain-journey',
    name: 'N3 Mountain Journey',
    japaneseName: 'N3 富士の道',
    track: 'N3',
    tagline: 'Complete 8-lesson JLPT N3 path: nuance, discourse connectors, and fluent reading',
    description:
      'Ascend the alpine shrine trail to master intermediate reasoning (わけだ・はずだ), discourse connectors, compound particles, N3 Kanji, essays, and natural listening.',
    guideCharacter: 'sora',
    mapX: 85,
    mapY: 26,
    accentHex: '#2563EB',
    sceneImage: GENERATED_ASSETS.envKyotoMountain,
    icon: 'mountain',
    lessonIds: lessonIdsForRegion('n3-mountain-journey'),
  },
];

export const ALL_REVIEW_SEEDS: LessonReviewSeed[] = LESSONS.flatMap(
  (lesson) => lesson.reviewSeeds
);

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-steps',
    title: 'First Harbor Step',
    japaneseTitle: 'はじめの一歩',
    description: 'Complete your very first Japanese adventure lesson.',
    xpBonus: 25,
    icon: 'lighthouse',
    check: (p) => Object.keys(p.completedLessons).length >= 1,
  },
  {
    id: 'harbor-explorer',
    title: 'Harbor Explorer',
    japaneseTitle: '港の旅人',
    description: 'Complete Hiragana Recognition and Basic Greetings in Hiragana Harbor.',
    xpBonus: 50,
    icon: 'wave',
    check: (p) =>
      Boolean(p.completedLessons['hiragana-recognition']) &&
      Boolean(p.completedLessons['basic-greetings']),
  },
  {
    id: 'market-regular',
    title: 'Market Regular',
    japaneseTitle: '市場の常連',
    description: 'Complete Katakana Recognition and Self-Introduction.',
    xpBonus: 60,
    icon: 'lantern',
    check: (p) =>
      Boolean(p.completedLessons['katakana-recognition']) &&
      Boolean(p.completedLessons['self-introduction']),
  },
  {
    id: 'kana-calligrapher',
    title: 'Kana Studio Scholar',
    japaneseTitle: 'かなの達人',
    description: 'Mark at least 15 Kana characters as mastered inside Kana Studio.',
    xpBonus: 60,
    icon: 'scroll',
    check: (p) => (p.skillMastery?.kanaMasteredIds.length ?? 0) >= 15,
  },
  {
    id: 'daily-spark',
    title: 'Daily Goal Keeper',
    japaneseTitle: '毎日の灯り',
    description: 'Reach your daily XP learning goal.',
    xpBonus: 30,
    icon: 'blossom',
    check: (p) => p.dailyXp >= p.dailyGoalXp,
  },
  {
    id: 'practice-crafter',
    title: 'Practice Crafter',
    japaneseTitle: 'ことばの職人',
    description: 'Complete an interactive activity in the Practice studio.',
    xpBonus: 30,
    icon: 'scroll',
    check: (p) => p.practiceSessionsCompleted >= 1,
  },
  {
    id: 'voice-of-japan',
    title: 'Brave Speaker',
    japaneseTitle: '声の冒険者',
    description: 'Complete a guided conversation in Speaking Studio.',
    xpBonus: 35,
    icon: 'torii',
    check: (p) => p.speakingSessionsCompleted >= 1,
  },
  {
    id: 'n5-graduate',
    title: 'Sakura District Scholar',
    japaneseTitle: 'さくら町マスター',
    description: 'Complete at least 8 adventure lessons or pass the JLPT N5 Mock Assessment.',
    xpBonus: 150,
    icon: 'blossom',
    check: (p) =>
      Object.keys(p.completedLessons).length >= 8 ||
      Boolean(p.skillMastery?.jlptMockHistory?.N5?.passed),
  },
  {
    id: 'n4-pathfinder',
    title: 'Kyoto Pagoda Pathfinder',
    japaneseTitle: '京都の達人',
    description: 'Complete an N4 Kyoto lesson or pass the JLPT N4 Mock Assessment.',
    xpBonus: 180,
    icon: 'pagoda',
    check: (p) =>
      N4_LESSONS.some((l) => Boolean(p.completedLessons[l.id])) ||
      Boolean(p.skillMastery?.jlptMockHistory?.N4?.passed),
  },
  {
    id: 'n3-summit-climber',
    title: 'Summit Trail Climber',
    japaneseTitle: '富士の頂',
    description: 'Complete an N3 Mountain Journey lesson or pass the JLPT N3 Mock Assessment.',
    xpBonus: 220,
    icon: 'mountain',
    check: (p) =>
      N3_LESSONS.some((l) => Boolean(p.completedLessons[l.id])) ||
      Boolean(p.skillMastery?.jlptMockHistory?.N3?.passed),
  },
];
