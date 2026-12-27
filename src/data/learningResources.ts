import type {
  CommunityResource,
  CommunityResourceCategory,
  CommunityResourceLevel,
  CommunityResourceType,
  LearningSkillDomain,
  ResourceAccessModel,
  ResourceVerificationStatus,
} from '../types/community';

export interface CuratedLearningResource {
  id: string;
  title: string;
  description: string;
  url: string;
  provider: string;
  category: CommunityResourceCategory;
  jlptLevels: CommunityResourceLevel[];
  skills: LearningSkillDomain[];
  resourceType: CommunityResourceType;
  accessModel: ResourceAccessModel;
  accountRequired: boolean;
  language: string;
  attribution: string;
  license: string;
  lastVerifiedAt: string;
  featured: boolean;
  verificationStatus: ResourceVerificationStatus;
  accessNote: string;
  tags: string[];
}

export const LEARNING_SKILL_LABELS: Record<LearningSkillDomain, string> = {
  kana: 'Kana',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  kanji: 'Kanji',
  reading: 'Reading',
  listening: 'Listening',
  speaking: 'Speaking',
  jlpt: 'JLPT Prep',
};

export const RESOURCE_ACCESS_MODELS: ResourceAccessModel[] = [
  'Free',
  'Freemium',
  'Open-license',
  'Paid',
];

/**
 * Curated supplementary Japanese-learning resources verified via HTTP check on 2026-12-27.
 * These are optional supplementary links—never mandatory curriculum—and KOTO links
 * directly to the original provider without copying third-party content.
 *
 * No ratings, bookmark counts, or download counts are fabricated.
 */
export const CURATED_LEARNING_RESOURCES: CuratedLearningResource[] = [
  {
    id: 'curated-irodori-jpf',
    title: 'IRODORI: Japanese for Life in Japan',
    description:
      'Official downloadable textbooks, audio tracks, word lists, and grammar notes from The Japan Foundation covering Starter (A1) through Elementary (A2) practical daily-life Japanese.',
    url: 'https://www.irodori.jpf.go.jp/en/',
    provider: 'The Japan Foundation',
    category: 'jlpt_n4',
    jlptLevels: ['Foundation', 'N5', 'N4'],
    skills: ['grammar', 'vocabulary', 'reading', 'listening', 'speaking'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'The Japan Foundation — IRODORI',
    license: 'Free public educational downloads (copyright retained by The Japan Foundation; not open-licensed for redistribution).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'Textbook PDFs and MP3 audio are free to download directly with no account required.',
    tags: ['irodori', 'japan-foundation', 'textbook', 'daily-life', 'n5', 'n4'],
  },
  {
    id: 'curated-minato-jf',
    title: 'JF Japanese e-Learning Minato',
    description:
      'The Japan Foundation’s structured online self-study platform hosting interactive Japanese courses (including IRODORI Online, Marugoto, Hiragana/Katakana, and cultural modules) with progress tracking.',
    url: 'https://minato-jf.jp/',
    provider: 'The Japan Foundation',
    category: 'jlpt_n5',
    jlptLevels: ['Foundation', 'N5', 'N4'],
    skills: ['kana', 'grammar', 'vocabulary', 'listening', 'speaking', 'jlpt'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: true,
    language: 'English / Japanese (multilingual)',
    attribution: 'The Japan Foundation — Minato',
    license: 'Free online learning platform (copyright retained by The Japan Foundation).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'Free courses; requires a free Minato account to enroll and track progress.',
    tags: ['minato', 'japan-foundation', 'course', 'kana', 'n5', 'n4'],
  },
  {
    id: 'curated-tofugu-japanese',
    title: 'Tofugu — Learn Japanese Guides',
    description:
      'In-depth free articles and mnemonic guides covering Hiragana, Katakana, foundational grammar, pronunciation, and structured study roadmaps for self-learners.',
    url: 'https://www.tofugu.com/japanese/',
    provider: 'Tofugu',
    category: 'kana_guides',
    jlptLevels: ['Foundation', 'N5', 'N4'],
    skills: ['kana', 'grammar', 'vocabulary', 'kanji'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'Tofugu (tofugu.com)',
    license: 'Free public web guides (copyright retained by Tofugu).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'All articles and Kana guides on the site are free to read with no account required.',
    tags: ['tofugu', 'hiragana', 'katakana', 'grammar', 'beginner'],
  },
  {
    id: 'curated-nhk-news-web-easy',
    title: 'NHK News Web Easy',
    description:
      'Daily simplified Japanese news articles with toggleable Furigana, audio narration, and dictionary pop-ups—widely used to bridge N4 learners into N3 reading comprehension.',
    url: 'https://news.web.nhk/news/easy/',
    provider: 'NHK',
    category: 'jlpt_n3',
    jlptLevels: ['N4', 'N3'],
    skills: ['reading', 'listening', 'vocabulary'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'Japanese (with Furigana)',
    attribution: 'NHK (Japan Broadcasting Corporation)',
    license: 'Free public news-reading site (copyright retained by NHK).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'Free with no account required. Legacy URL www3.nhk.or.jp/news/easy/ redirected here on 2026-12-27.',
    tags: ['nhk', 'news', 'reading', 'furigana', 'n4', 'n3'],
  },
  {
    id: 'curated-nhk-easy-japanese',
    title: 'NHK World — Easy Japanese',
    description:
      'Free structured dialogue lessons, audio recordings, and travel/everyday phrase guides from NHK World-Japan suited for Foundation listening and speaking practice.',
    url: 'https://www3.nhk.or.jp/nhkworld/lesson/en/',
    provider: 'NHK World-Japan',
    category: 'listening_resources',
    jlptLevels: ['Foundation', 'N5'],
    skills: ['listening', 'speaking', 'vocabulary'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'NHK World-Japan',
    license: 'Free public educational resource (copyright retained by NHK).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'Free with no account required. Legacy URL www.nhk.or.jp/lesson/en/ redirected here on 2026-12-27.',
    tags: ['nhk', 'listening', 'speaking', 'audio', 'beginner'],
  },
  {
    id: 'curated-satori-reader',
    title: 'Satori Reader',
    description:
      'Graded serialized stories, essays, and news with native audio, contextual grammar notes, and customizable Kanji/Furigana display designed for upper-beginner to intermediate readers.',
    url: 'https://www.satorireader.com/',
    provider: 'Satori Reader (Human Japanese)',
    category: 'jlpt_n3',
    jlptLevels: ['N4', 'N3', 'N2'],
    skills: ['reading', 'listening', 'vocabulary', 'grammar'],
    resourceType: 'website_link',
    accessModel: 'Freemium',
    accountRequired: true,
    language: 'English / Japanese',
    attribution: 'Satori Reader (satorireader.com)',
    license: 'Proprietary freemium platform; limited free starter episodes, paid subscription for full library.',
    lastVerifiedAt: '2026-12-27',
    featured: false,
    verificationStatus: 'verified',
    accessNote: 'Free account unlocks initial episodes in each series; full content archive requires a paid subscription.',
    tags: ['satori-reader', 'reading', 'audio', 'freemium', 'n4', 'n3'],
  },
  {
    id: 'curated-japanesepod101',
    title: 'JapanesePod101',
    description:
      'Audio and video podcast-style Japanese lessons spanning absolute beginner through advanced dialogues, everyday culture notes, and rotating weekly free lessons.',
    url: 'https://www.japanesepod101.com/',
    provider: 'Innovative Language Learning',
    category: 'listening_resources',
    jlptLevels: ['Foundation', 'N5', 'N4', 'N3'],
    skills: ['listening', 'speaking', 'vocabulary'],
    resourceType: 'website_link',
    accessModel: 'Freemium',
    accountRequired: true,
    language: 'English / Japanese',
    attribution: 'JapanesePod101 (Innovative Language Learning)',
    license: 'Proprietary freemium platform; limited free lifetime tier, paid plans for archive and PDFs.',
    lastVerifiedAt: '2026-12-27',
    featured: false,
    verificationStatus: 'verified',
    accessNote: 'Requires a free account. Starter lessons and rotating weekly items are free; full archive and lesson PDFs require a paid tier.',
    tags: ['japanesepod101', 'listening', 'podcast', 'freemium'],
  },
  {
    id: 'curated-kanjivg-project',
    title: 'KanjiVG Open Stroke-Order Archive',
    description:
      'Open-licensed SVG stroke-order and component decomposition dataset for Japanese Kanji and Kana created by Ulrich Apel, used to verify stroke direction and counts.',
    url: 'https://kanjivg.tagaini.net/',
    provider: 'KanjiVG Project (Ulrich Apel)',
    category: 'kanji_worksheets',
    jlptLevels: ['General', 'N5', 'N4', 'N3'],
    skills: ['kanji', 'kana'],
    resourceType: 'website_link',
    accessModel: 'Open-license',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'KanjiVG — Ulrich Apel (kanjivg.tagaini.net)',
    license: 'Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'verified',
    accessNote: 'Open-license dataset downloadable without an account. Derivative works must preserve CC BY-SA 3.0 attribution and share-alike terms.',
    tags: ['kanji', 'stroke-order', 'kanjivg', 'open-license', 'cc-by-sa'],
  },
  {
    id: 'curated-jisho-dictionary',
    title: 'Jisho.org Japanese Dictionary',
    description:
      'Fast Japanese-English dictionary powered by open dictionary datasets (JMdict, KANJIDIC2, Tatoeba) supporting radical lookup, stroke-count search, JLPT tags, and verb de-inflection.',
    url: 'https://jisho.org/',
    provider: 'Jisho.org',
    category: 'vocabulary_lists',
    jlptLevels: ['General', 'Foundation', 'N5', 'N4', 'N3', 'N2', 'N1'],
    skills: ['kanji', 'vocabulary', 'grammar', 'reading'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'Jisho.org (powered by JMdict, KANJIDIC2, Tatoeba)',
    license: 'Free web interface; underlying dictionary data governed by their respective open licenses (EDRDG / CC).',
    lastVerifiedAt: '2026-12-27',
    featured: false,
    verificationStatus: 'verified',
    accessNote: 'Free web lookup with no account required.',
    tags: ['dictionary', 'radicals', 'kanji', 'vocabulary', 'jmdict'],
  },
  {
    id: 'curated-jlpt-official-samples',
    title: 'Official JLPT Sample Questions Portal (N5–N1)',
    description:
      'Official sample exam booklets and listening audio published by The Japan Foundation and JEES for inspecting authentic JLPT question formats.',
    url: 'https://www.jlpt.jp/e/samples/forlearners.html',
    provider: 'The Japan Foundation & JEES',
    category: 'jlpt_n5',
    jlptLevels: ['N5', 'N4', 'N3', 'N2', 'N1'],
    skills: ['jlpt', 'reading', 'listening', 'grammar', 'vocabulary', 'kanji'],
    resourceType: 'website_link',
    accessModel: 'Free',
    accountRequired: false,
    language: 'English / Japanese',
    attribution: 'The Japan Foundation & JEES (jlpt.jp)',
    license: 'Free official sample materials (copyright retained by The Japan Foundation & JEES).',
    lastVerifiedAt: '2026-12-27',
    featured: true,
    verificationStatus: 'maintenance_at_check',
    accessNote: 'Free official samples with no account required. Note: URL redirected to jlpt.jp/maintenance.html during check on 2026-12-27.',
    tags: ['jlpt', 'official', 'sample-exam', 'listening', 'n5', 'n4', 'n3'],
  },
];

export type LearningDomainKey =
  | 'kana'
  | 'foundation'
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'kanji'
  | 'jlpt';

const DOMAIN_RESOURCE_IDS: Record<LearningDomainKey, string[]> = {
  kana: ['curated-tofugu-japanese', 'curated-minato-jf'],
  foundation: ['curated-irodori-jpf', 'curated-minato-jf', 'curated-tofugu-japanese'],
  reading: ['curated-nhk-news-web-easy', 'curated-satori-reader'],
  listening: ['curated-nhk-easy-japanese', 'curated-minato-jf', 'curated-japanesepod101'],
  speaking: ['curated-minato-jf', 'curated-nhk-easy-japanese'],
  kanji: ['curated-kanjivg-project', 'curated-jisho-dictionary'],
  jlpt: ['curated-jlpt-official-samples', 'curated-minato-jf'],
};

/**
 * Returns the curated supplementary external resources mapped to a KOTO learning area.
 */
export function getResourcesForDomain(
  domain: LearningDomainKey,
  resources: readonly CuratedLearningResource[] = CURATED_LEARNING_RESOURCES
): CuratedLearningResource[] {
  const byId = new Map(resources.map((r) => [r.id, r]));
  return DOMAIN_RESOURCE_IDS[domain]
    .map((id) => byId.get(id))
    .filter((item): item is CuratedLearningResource => Boolean(item));
}

export interface LearningResourceFilters {
  search?: string;
  jlptLevel?: CommunityResourceLevel | 'all';
  skill?: LearningSkillDomain | 'all';
  resourceType?: CommunityResourceType | 'all';
  accessModel?: ResourceAccessModel | 'all';
  category?: CommunityResourceCategory | 'all';
}

/**
 * Pure filter function for the curated learning resource catalog.
 */
export function filterLearningResources(
  resources: readonly CuratedLearningResource[],
  filters: LearningResourceFilters
): CuratedLearningResource[] {
  const q = (filters.search ?? '').trim().toLowerCase();

  return resources.filter((item) => {
    if (
      filters.category &&
      filters.category !== 'all' &&
      item.category !== filters.category
    ) {
      return false;
    }
    if (
      filters.jlptLevel &&
      filters.jlptLevel !== 'all' &&
      !item.jlptLevels.includes(filters.jlptLevel)
    ) {
      return false;
    }
    if (
      filters.skill &&
      filters.skill !== 'all' &&
      !item.skills.includes(filters.skill)
    ) {
      return false;
    }
    if (
      filters.resourceType &&
      filters.resourceType !== 'all' &&
      item.resourceType !== filters.resourceType
    ) {
      return false;
    }
    if (
      filters.accessModel &&
      filters.accessModel !== 'all' &&
      item.accessModel !== filters.accessModel
    ) {
      return false;
    }
    if (q) {
      const haystack = [
        item.title,
        item.description,
        item.provider,
        item.attribution,
        item.accessModel,
        ...item.jlptLevels,
        ...item.skills,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Maps a CuratedLearningResource into the CommunityResource view shape with
 * strictly zero fabricated bookmark/download counters.
 */
export function toCommunityResourceView(
  resource: CuratedLearningResource
): CommunityResource {
  const primaryLevel: CommunityResourceLevel =
    resource.jlptLevels[0] ?? 'General';
  return {
    id: resource.id,
    uploaderId: 'koto-editorial',
    uploaderName: resource.provider,
    title: resource.title,
    description: resource.description,
    category: resource.category,
    level: primaryLevel,
    resourceType: resource.resourceType,
    language: resource.language,
    tags: resource.tags,
    externalUrl: resource.url,
    storagePath: null,
    fileName: null,
    mimeType: null,
    fileSizeBytes: null,
    sourceAttribution: resource.attribution,
    licenseDeclaration: resource.license,
    status: 'approved',
    rejectionReason: null,
    editorFeatured: resource.featured,
    approvedBy: 'koto-editorial',
    approvedAt: `${resource.lastVerifiedAt}T00:00:00.000Z`,
    bookmarksCount: 0,
    downloadsCount: 0,
    createdAt: `${resource.lastVerifiedAt}T00:00:00.000Z`,
    updatedAt: `${resource.lastVerifiedAt}T00:00:00.000Z`,
    isCuratedShowcase: true,
    accessModel: resource.accessModel,
    accountRequired: resource.accountRequired,
    skills: resource.skills,
    lastVerifiedAt: resource.lastVerifiedAt,
    verificationStatus: resource.verificationStatus,
    accessNote: resource.accessNote,
  };
}
