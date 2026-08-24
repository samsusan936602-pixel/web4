import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOpenBeautyFactsRecords,
  normalizeOpenBeautyFactsProduct,
  openBeautyFactsImageSource
} from '../ingest/open-beauty-facts-source.mjs';

const rawCleanser = {
  code: '3337875597180',
  product_name: 'CeraVe Hydraterende Reinigingscreme',
  product_name_en: 'Hydrating Cleanser',
  brands: 'CeraVe',
  categories: 'Cleansers',
  categories_tags: ['en:face', 'en:cleansers'],
  image_front_url: 'https://images.openbeautyfacts.org/images/products/333/787/559/7180/front_nl.31.400.jpg',
  image_url: 'https://images.openbeautyfacts.org/images/products/333/787/559/7180/front_nl.31.400.jpg',
  ingredients_text_en: 'Aqua, Water, Glycerin, Cetearyl Alcohol, Ceramide NP, Sodium Hyaluronate, Tocopherol',
  quantity: '236 ml',
  url: 'https://world.openbeautyfacts.org/product/3337875597180/hydrating-cleanser-cerave',
  completeness: 0.5625
};

test('normalizes Open Beauty Facts products into audited real-image source records', () => {
  const record = normalizeOpenBeautyFactsProduct(rawCleanser, {
    category: 'Cleansers',
    index: 0,
    imageDimensions: { width: 1200, height: 1600 }
  });

  assert.equal(record.productId, 'OBF-CLN-3337875597180');
  assert.equal(record.title, 'CeraVe Hydrating Cleanser');
  assert.equal(record.vendor, 'CeraVe');
  assert.equal(record.category, 'Cleansers');
  assert.equal(record.sku, 'OBF-3337875597180');
  assert.equal(record.size, '236 ml');
  assert.equal(record.images.length, 2);
  assert.equal(record.images[0].src, '/images/products/open-beauty-facts/cerave-hydrating-cleanser-3337875597180-front.jpg');
  assert.equal(record.images[0].sourceDomain, 'world.openbeautyfacts.org');
  assert.equal(record.images[0].licenseStatus, 'open_beauty_facts_cc_by_sa');
  assert.equal(record.images[0].sourceUrl, rawCleanser.url);
  assert.equal(record.images[0].width, 1200);
  assert.ok(record.inci.includes('Glycerin'));
  assert.equal(record.collection, 'ORSC MAKEYON Beauty Edit');
  assert.equal(record.benefitClaims[0].evidenceLevel, 'manual_review');
  assert.equal(record.batchTraceability.madeFor, 'CeraVe');
});

test('Open Beauty Facts adapter rejects missing images and banned public claim terms', () => {
  assert.equal(normalizeOpenBeautyFactsProduct({ ...rawCleanser, image_front_url: '', image_url: '' }, { category: 'Cleansers' }), null);
  assert.equal(normalizeOpenBeautyFactsProduct({ ...rawCleanser, product_name_en: 'Daily SPF Sunscreen' }, { category: 'Moisturizers' }), null);
  assert.equal(normalizeOpenBeautyFactsProduct({ ...rawCleanser, product_name_en: 'Blemish Control Cleanser' }, { category: 'Cleansers' }), null);
  assert.equal(normalizeOpenBeautyFactsProduct({ ...rawCleanser, product_name_en: 'Blackhead Clearing Daily Scrub' }, { category: 'Cleansers' }), null);
});

test('Open Beauty Facts record generation is deterministic and category scoped', () => {
  const records = buildOpenBeautyFactsRecords([rawCleanser, { ...rawCleanser, code: '3337875597181' }], {
    category: 'Cleansers',
    imageDimensions: { width: 1200, height: 1600 }
  });

  assert.deepEqual(records.map((record) => record.productId), ['OBF-CLN-3337875597180', 'OBF-CLN-3337875597181']);
  assert.equal(records[0].slug, 'cerave-hydrating-cleanser-3337875597180');
  assert.equal(records[1].slug, 'cerave-hydrating-cleanser-3337875597181');
});

test('Open Beauty Facts image source derives public and original image locations', () => {
  const source = openBeautyFactsImageSource(rawCleanser);

  assert.equal(source.displayUrl, rawCleanser.image_front_url);
  assert.equal(source.originalUrl, 'https://images.openbeautyfacts.org/images/products/333/787/559/7180/1.jpg');
  assert.equal(source.publicFrontPath, '/images/products/open-beauty-facts/cerave-hydrating-cleanser-3337875597180-front.jpg');
  assert.equal(source.publicDetailPath, '/images/products/open-beauty-facts/cerave-hydrating-cleanser-3337875597180-detail.jpg');
});
