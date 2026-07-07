import assert from 'node:assert/strict';
import test from 'node:test';
import { products, slugify } from '../../src/lib/catalog.mjs';
import {
  filterProducts,
  getSearchFallbackProducts,
  normalizePrivacyConsent,
  parseFilterState,
  searchProducts,
  serializeFilterState
} from '../../src/lib/storefront-commerce.mjs';

test('filter state reads enhanced query params and maps legacy tag to concern', () => {
  const state = parseFilterState(new URLSearchParams('category=cleansers&skinType=normal&tag=daily-buildup&format=gel&scent=fragrance-free&priceMin=20&priceMax=35&fragranceFree=true&sort=best-match'));

  assert.deepEqual(state, {
    category: 'cleansers',
    skinType: 'normal',
    concern: 'daily-buildup',
    format: 'gel',
    scent: 'fragrance-free',
    priceMin: 20,
    priceMax: 35,
    fragranceFree: true,
    sort: 'best-match'
  });
});

test('privacy consent honors global privacy control by default', () => {
  const consent = normalizePrivacyConsent({ analytics: true, marketing: true }, { globalPrivacyControl: true });
  assert.equal(consent.analytics, true);
  assert.equal(consent.marketing, false);
  assert.equal(consent.saleOptOut, true);
  assert.equal(consent.gpcSignal, true);
});

test('filter state serializes enhanced params without leaking defaults', () => {
  const params = serializeFilterState({
    category: 'serums',
    skinType: 'sensitive',
    concern: 'hydration-feel',
    format: 'gel-serum',
    scent: 'fragrance-free',
    priceMin: 24,
    priceMax: 58,
    fragranceFree: true,
    sort: 'routine-order'
  });

  assert.equal(params.toString(), 'category=serums&skinType=sensitive&concern=hydration-feel&format=gel-serum&scent=fragrance-free&priceMin=24&priceMax=58&fragranceFree=true&sort=routine-order');
  assert.equal(serializeFilterState(parseFilterState(new URLSearchParams())).toString(), '');
});

test('filter products supports fragrance-free exact match, format, scent, concern, and price range', () => {
  const sample = products.find((product) => (
    slugify(product.category) === 'cleansers'
    && product.scent === 'Fragrance-free'
    && product.concern.length > 0
    && product.skinType.length > 0
    && product.format
    && product.price > 0
  ));
  assert.ok(sample, 'catalog needs at least one filterable fragrance-free cleanser sample');

  const expectedSkinType = slugify(sample.skinType[0]);
  const expectedConcern = slugify(sample.concern[0]);
  const expectedFormat = slugify(sample.format);
  const items = filterProducts({
    category: slugify(sample.category),
    skinType: expectedSkinType,
    concern: expectedConcern,
    format: expectedFormat,
    scent: 'fragrance-free',
    priceMin: sample.price,
    priceMax: sample.price,
    fragranceFree: true,
    sort: 'featured'
  });

  assert.ok(items.length > 0);
  assert.ok(items.some((product) => product.slug === sample.slug));
  for (const product of items) {
    assert.equal(slugify(product.category), slugify(sample.category));
    assert.ok(product.skinType.map(slugify).some((item) => item === expectedSkinType || item === 'all-skin-types'));
    assert.ok(product.concern.map(slugify).includes(expectedConcern));
    assert.equal(slugify(product.format), expectedFormat);
    assert.equal(product.scent, 'Fragrance-free');
    assert.equal(product.price, sample.price);
  }
});

test('best-match sorting prioritizes matching beauty signals before title fallback', () => {
  const items = filterProducts({ skinType: 'sensitive', concern: 'comfort', sort: 'best-match' });

  assert.ok(items.length > 2);
  const firstSkinTypes = items[0].skinType.map(slugify);
  const firstScore = firstSkinTypes.includes('sensitive') || firstSkinTypes.includes('all-skin-types') ? 1 : 0;
  assert.equal(firstScore, 1);
  assert.ok(items[0].concern.map(slugify).includes('comfort') || items[0].tags.map(slugify).includes('comfort'));
});

test('routine-order sorting keeps cleanser serum moisturizer before other categories', () => {
  const items = filterProducts({ sort: 'routine-order' });
  const firstCategories = items.map((product) => product.category);

  assert.ok(firstCategories.indexOf('Cleansers') < firstCategories.indexOf('Serums'));
  assert.ok(firstCategories.indexOf('Serums') < firstCategories.indexOf('Moisturizers'));
});

test('search includes enhanced formula fields and fallback recommendations stay public', () => {
  const matches = searchProducts('fragrance-free');
  const fallback = getSearchFallbackProducts('hydration', products, 4);
  const serialized = JSON.stringify(fallback);

  assert.ok(matches.length > 0);
  assert.ok(matches.every((product) => product.scent === 'Fragrance-free' || product.tags.join(' ').toLowerCase().includes('fragrance-free')));
  assert.equal(fallback.length, 4);
  assert.equal(serialized.includes('sourceUrl'), false);
  assert.equal(serialized.includes('licenseStatus'), false);
  assert.equal(serialized.includes('internal://'), false);
});
