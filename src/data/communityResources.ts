import type {
  CommunityResource,
  CommunityResourceCategory,
  CommunityResourceType,
} from '../types/community';
import {
  CURATED_LEARNING_RESOURCES,
  toCommunityResourceView,
} from './learningResources';

export interface CategoryMeta {
  id: CommunityResourceCategory;
  label: string;
  japanese: string;
  description: string;
}

export const COMMUNITY_CATEGORIES: CategoryMeta[] = [
  {
    id: 'kana_guides',
    label: 'Kana Guides',
    japanese: 'かなガイド',
    description: 'Hiragana & Katakana charts, stroke mnemonics, and print sheets',
  },
  {
    id: 'kanji_worksheets',
    label: 'Kanji Worksheets',
    japanese: '漢字練習帳',
    description: 'Radical guides, genkōyōshi tracing sheets, and compound lists',
  },
  {
    id: 'grammar_notes',
    label: 'Grammar Notes',
    japanese: '文法ノート',
    description: 'Clear particle charts, verb conjugation tables, and pattern notes',
  },
  {
    id: 'vocabulary_lists',
    label: 'Vocabulary Lists',
    japanese: '語彙リスト',
    description: 'Downloadable CSV wordbanks, themed glossaries, and decks',
  },
  {
    id: 'jlpt_n5',
    label: 'JLPT N5 Materials',
    japanese: 'JLPT N5対策',
    description: 'Beginner study plans, sample drills, and N5 checklists',
  },
  {
    id: 'jlpt_n4',
    label: 'JLPT N4 Materials',
    japanese: 'JLPT N4対策',
    description: 'Lower-intermediate reading sets, grammar tables, and mock drills',
  },
  {
    id: 'jlpt_n3',
    label: 'JLPT N3 Materials',
    japanese: 'JLPT N3対策',
    description: 'Intermediate comprehension guides, news primers, and Kanji sheets',
  },
  {
    id: 'youtube_lessons',
    label: 'YouTube Lessons',
    japanese: '動画レッスン',
    description: 'Curated Japanese video tutorials, listening playlists, and shadowing',
  },
  {
    id: 'listening_resources',
    label: 'Listening Resources',
    japanese: '聴解教材',
    description: 'Podcasts, slow-Japanese transcripts, and dialogue audio guides',
  },
  {
    id: 'study_templates',
    label: 'Study Templates',
    japanese: '学習テンプレート',
    description: 'Daily study planners, Anki templates, and immersion trackers',
  },
];

export const RESOURCE_TYPE_META: Record<
  CommunityResourceType,
  { label: string; shortLabel: string; isLinkOnly: boolean; acceptHint: string }
> = {
  pdf: {
    label: 'PDF Guide / Document',
    shortLabel: 'PDF',
    isLinkOnly: false,
    acceptHint: '.pdf (max 15 MB)',
  },
  study_notes: {
    label: 'Study Notes (MD / TXT / PDF)',
    shortLabel: 'Notes',
    isLinkOnly: false,
    acceptHint: '.pdf, .md, .txt (max 15 MB)',
  },
  worksheet: {
    label: 'Printable Worksheet',
    shortLabel: 'Worksheet',
    isLinkOnly: false,
    acceptHint: '.pdf, .zip (max 15 MB)',
  },
  vocab_csv: {
    label: 'Vocabulary CSV / JSON',
    shortLabel: 'Vocab CSV',
    isLinkOnly: false,
    acceptHint: '.csv, .json (max 15 MB)',
  },
  flashcard_deck: {
    label: 'Flashcard Deck (.apkg / .zip)',
    shortLabel: 'Deck',
    isLinkOnly: false,
    acceptHint: '.apkg, .zip, .csv (max 15 MB)',
  },
  youtube_link: {
    label: 'YouTube Lesson Link',
    shortLabel: 'YouTube',
    isLinkOnly: true,
    acceptHint: 'https://www.youtube.com/... or https://youtu.be/...',
  },
  website_link: {
    label: 'Educational Website Link',
    shortLabel: 'Website',
    isLinkOnly: true,
    acceptHint: 'https://... (verified educational site)',
  },
  other: {
    label: 'Other Educational Resource',
    shortLabel: 'Other',
    isLinkOnly: false,
    acceptHint: '.pdf, .zip, .txt, .md, .csv, .json or HTTPS link',
  },
};

/**
 * Curated external Japanese-learning reference items clearly marked with
 * `isCuratedShowcase: true`. All entries come from `CURATED_LEARNING_RESOURCES`
 * with verified metadata and strictly zero fabricated bookmark or download counts.
 */
export const CURATED_SHOWCASE_RESOURCES: CommunityResource[] =
  CURATED_LEARNING_RESOURCES.map(toCommunityResourceView);
