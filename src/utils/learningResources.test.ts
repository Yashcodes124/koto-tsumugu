import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURATED_LEARNING_RESOURCES,
  filterLearningResources,
  getResourcesForDomain,
  LEARNING_SKILL_LABELS,
  RESOURCE_ACCESS_MODELS,
  toCommunityResourceView,
  type LearningDomainKey,
} from '../data/learningResources';
import { CURATED_SHOWCASE_RESOURCES } from '../data/communityResources';
import { sanitizeCommunitySearchTerm } from '../services/communityRepository';

test('curated learning resource catalog has valid, complete, non-fabricated metadata', () => {
  assert.equal(CURATED_LEARNING_RESOURCES.length, 10);

  const ids = new Set<string>();
  const urls = new Set<string>();

  for (const item of CURATED_LEARNING_RESOURCES) {
    assert.ok(item.id.length > 0, 'Resource ID must be non-empty');
    assert.equal(ids.has(item.id), false, `Duplicate resource ID: ${item.id}`);
    ids.add(item.id);

    assert.ok(item.url.startsWith('https://'), `URL must use HTTPS: ${item.url}`);
    assert.equal(urls.has(item.url), false, `Duplicate resource URL: ${item.url}`);
    urls.add(item.url);

    assert.ok(item.title.trim().length > 0, `Empty title for ${item.id}`);
    assert.ok(item.provider.trim().length > 0, `Empty provider for ${item.id}`);
    assert.ok(item.attribution.trim().length > 0, `Empty attribution for ${item.id}`);
    assert.ok(item.license.trim().length > 0, `Empty license for ${item.id}`);
    assert.ok(item.accessNote.trim().length > 0, `Empty accessNote for ${item.id}`);
    assert.match(item.lastVerifiedAt, /^\d{4}-\d{2}-\d{2}$/, `Invalid date for ${item.id}`);
    assert.ok(
      RESOURCE_ACCESS_MODELS.includes(item.accessModel),
      `Invalid accessModel for ${item.id}: ${item.accessModel}`
    );
    assert.ok(item.skills.length >= 1, `Expected at least one skill for ${item.id}`);
    for (const skill of item.skills) {
      assert.ok(skill in LEARNING_SKILL_LABELS, `Unknown skill label: ${skill}`);
    }
    assert.ok(item.jlptLevels.length >= 1, `Expected at least one JLPT level for ${item.id}`);
  }
});

test('honest access classification for freemium, open-license, and account-gated resources', () => {
  const byId = new Map(CURATED_LEARNING_RESOURCES.map((r) => [r.id, r]));

  assert.equal(byId.get('curated-satori-reader')?.accessModel, 'Freemium');
  assert.equal(byId.get('curated-satori-reader')?.accountRequired, true);

  assert.equal(byId.get('curated-japanesepod101')?.accessModel, 'Freemium');
  assert.equal(byId.get('curated-japanesepod101')?.accountRequired, true);

  assert.equal(byId.get('curated-minato-jf')?.accessModel, 'Free');
  assert.equal(byId.get('curated-minato-jf')?.accountRequired, true);

  assert.equal(byId.get('curated-kanjivg-project')?.accessModel, 'Open-license');
  assert.equal(byId.get('curated-kanjivg-project')?.accountRequired, false);

  assert.equal(
    byId.get('curated-jlpt-official-samples')?.verificationStatus,
    'maintenance_at_check'
  );
});

test('toCommunityResourceView and CURATED_SHOWCASE_RESOURCES never fabricate bookmark or download counts', () => {
  assert.equal(CURATED_SHOWCASE_RESOURCES.length, CURATED_LEARNING_RESOURCES.length);

  for (const raw of CURATED_LEARNING_RESOURCES) {
    const view = toCommunityResourceView(raw);
    assert.equal(view.bookmarksCount, 0, `Expected 0 bookmarksCount for ${raw.id}`);
    assert.equal(view.downloadsCount, 0, `Expected 0 downloadsCount for ${raw.id}`);
    assert.equal(view.isCuratedShowcase, true);
    assert.equal(view.accessModel, raw.accessModel);
    assert.equal(view.accountRequired, raw.accountRequired);
    assert.equal(view.lastVerifiedAt, raw.lastVerifiedAt);
    assert.equal(view.verificationStatus, raw.verificationStatus);
  }
});

test('filterLearningResources filters accurately by JLPT level, skill, access model, category, type, and search', () => {
  const freemium = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    accessModel: 'Freemium',
  });
  assert.deepEqual(
    freemium.map((r) => r.id).sort(),
    ['curated-japanesepod101', 'curated-satori-reader']
  );

  const openLicense = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    accessModel: 'Open-license',
  });
  assert.deepEqual(
    openLicense.map((r) => r.id),
    ['curated-kanjivg-project']
  );

  const kanaFree = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    skill: 'kana',
    accessModel: 'Free',
  });
  assert.deepEqual(
    kanaFree.map((r) => r.id).sort(),
    ['curated-minato-jf', 'curated-tofugu-japanese']
  );

  const n3Reading = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    jlptLevel: 'N3',
    skill: 'reading',
  });
  assert.ok(n3Reading.some((r) => r.id === 'curated-nhk-news-web-easy'));
  assert.ok(n3Reading.some((r) => r.id === 'curated-satori-reader'));

  const nhkSearch = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    search: 'furigana',
  });
  assert.ok(nhkSearch.some((r) => r.id === 'curated-nhk-news-web-easy'));

  const byCategory = filterLearningResources(CURATED_LEARNING_RESOURCES, {
    category: 'kanji_worksheets',
  });
  assert.deepEqual(
    byCategory.map((r) => r.id),
    ['curated-kanjivg-project']
  );
});

test('getResourcesForDomain returns expected curated links for every KOTO domain', () => {
  const domains: LearningDomainKey[] = [
    'kana',
    'foundation',
    'reading',
    'listening',
    'speaking',
    'kanji',
    'jlpt',
  ];

  for (const domain of domains) {
    const items = getResourcesForDomain(domain);
    assert.ok(items.length >= 2, `Expected >= 2 resources for domain ${domain}`);
  }

  assert.ok(
    getResourcesForDomain('kanji').some((r) => r.id === 'curated-kanjivg-project')
  );
  assert.ok(
    getResourcesForDomain('jlpt').some((r) => r.id === 'curated-jlpt-official-samples')
  );
});

test('sanitizeCommunitySearchTerm strips PostgREST filter injection characters safely', () => {
  assert.equal(sanitizeCommunitySearchTerm('  JLPT N5,N4  '), 'JLPT N5 N4');
  assert.equal(
    sanitizeCommunitySearchTerm('test%),or(status.eq.pending)'),
    'test or status.eq.pending'
  );
  assert.equal(sanitizeCommunitySearchTerm('***___%%%'), '');
  assert.equal(sanitizeCommunitySearchTerm('a'.repeat(150)).length, 100);
});
