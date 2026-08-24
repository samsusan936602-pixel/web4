import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import {
  analyzeImageCleanliness,
  buildProductImageQueries,
  isLikelyCleanProductCandidate
} from '../ingest/fetch-real-product-images.mjs';

const product = {
  title: 'CeraVe Hydrating Cleanser',
  vendor: 'CeraVe',
  sku: 'OBF-3337875597180',
  size: '236 ml',
  slug: 'cerave-hydrating-cleanser-3337875597180'
};

test('real product image query builder targets clean ecommerce packshots', () => {
  const queries = buildProductImageQueries(product);

  assert.ok(queries.length >= 3);
  assert.ok(queries[0].includes('"CeraVe"'));
  assert.ok(queries[0].includes('"CeraVe Hydrating Cleanser"'));
  assert.ok(queries[0].includes('white background'));
  assert.ok(queries.some((query) => query.includes('3337875597180')));
});

test('image cleanliness check accepts white-background packshots and rejects busy photos', async () => {
  const cleanPackshot = await sharp({
    create: {
      width: 1200,
      height: 1400,
      channels: 4,
      background: '#ffffff'
    }
  })
    .composite([{ input: Buffer.from('<svg width="360" height="760"><rect x="80" y="20" width="200" height="720" rx="48" fill="#4da6ff"/></svg>'), top: 300, left: 420 }])
    .png()
    .toBuffer();

  const busyPhoto = await sharp({
    create: {
      width: 1200,
      height: 900,
      channels: 3,
      background: '#c99a73'
    }
  })
    .composite([{ input: Buffer.from('<svg width="600" height="500"><rect width="600" height="500" fill="#0b3d91"/><circle cx="220" cy="260" r="180" fill="#d49a73"/></svg>'), top: 180, left: 300 }])
    .jpeg()
    .toBuffer();

  assert.equal((await analyzeImageCleanliness(cleanPackshot)).ok, true);
  assert.equal((await analyzeImageCleanliness(busyPhoto)).ok, false);
});

test('candidate filter accepts high-resolution clean product packshots', () => {
  const candidate = {
    image: 'https://www.example-store.com/images/cerave-hydrating-cleanser-236ml.png',
    title: 'CeraVe Hydrating Cleanser 236ml product image',
    width: 1600,
    height: 2400,
    url: 'https://www.example-store.com/cerave-hydrating-cleanser-236ml'
  };

  assert.equal(isLikelyCleanProductCandidate(candidate, product).ok, true);
});

test('candidate filter rejects clutter, watermarks, labels, and low resolution images', () => {
  const badCandidates = [
    { image: 'https://x.test/cerave-barcode.jpg', title: 'CeraVe barcode label', width: 1800, height: 300 },
    { image: 'https://x.test/watermarked-cerave.jpg', title: 'CeraVe product watermark', width: 1200, height: 1200 },
    { image: 'https://x.test/cerave-hand-bathroom.jpg', title: 'CeraVe in hand bathroom shelf', width: 1600, height: 1200 },
    { image: 'https://x.test/cerave-cleanser-thumb.jpg', title: 'CeraVe Hydrating Cleanser', width: 500, height: 500 },
    { image: 'https://everydayhealth.example/cerave-cleanser.png', title: 'CeraVe Hydrating Cleanser health article', width: 1600, height: 1600 },
    { image: 'https://x.test/cerave-spf-acne-treatment.png', title: 'CeraVe Hydrating Cleanser SPF acne treatment', width: 1600, height: 1600 },
    { image: 'https://x.test/unrelated-product.png', title: 'Unrelated moisturizer product image', width: 1600, height: 1600 }
  ];

  for (const candidate of badCandidates) {
    assert.equal(isLikelyCleanProductCandidate(candidate, product).ok, false, candidate.image);
  }
});
