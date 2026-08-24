import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanCatalogRecord, cleanDescription, cleanTitle, parseCatalogJson } from '../ingest/catalog-copy.mjs';

test('parses UTF-8 catalog JSON with a byte-order mark', () => {
  assert.deepEqual(parseCatalogJson('\uFEFF{"products":[]}'), { products: [] });
});

test('repairs the four highlighted deodorant titles', () => {
  assert.equal(cleanTitle({ sku: 'OBF-3014230021404' }), 'Brut Original Deodorant Spray for Men, 200 ml');
  assert.equal(cleanTitle({ sku: 'OBF-3600551154947' }), 'Ushuaïa 48H Antiperspirant');
  assert.equal(cleanTitle({ sku: 'OBF-3337875553278' }), 'Vichy Mineral Roll-On Deodorant, Aluminum Salt-Free');
  assert.equal(cleanTitle({ sku: 'OBF-3600523438075' }), "L'Oréal Men Expert Invincible Sport 96H Roll-On");
});

test('deduplicates a repeated brand and normalizes units', () => {
  assert.equal(
    cleanTitle({ sku: 'TEST', vendor: 'Nivea', title: 'Nivea Nivea Soft Moisturizing Cream 400mL' }),
    'Nivea Soft Moisturizing Cream 400 ml'
  );
});

test('creates concise natural descriptions without unsupported efficacy claims', () => {
  const description = cleanDescription({
    sku: 'TEST', vendor: 'CeraVe', title: 'CeraVe Hydrating Cleanser',
    category: 'Cleansers', format: 'Cleanser', size: '236ml', scent: 'Fragrance-free'
  });
  assert.equal(description, 'CeraVe Hydrating Cleanser is a cleanser for facial cleansing in a 236 ml size. It is fragrance-free.');
});

test('cleans SEO copy and image alternatives with the same product identity', () => {
  const cleaned = cleanCatalogRecord({
    sku: 'OBF-3014230021404', vendor: 'Unilever', title: 'Unilever Brut D茅odorant Homme Spray Original 200ml',
    category: 'Deodorant', format: 'Spray', size: '200ml', images: [{ imageRole: 'packshot', alt: 'bad' }]
  });
  assert.equal(cleaned.seoTitle, 'Brut Original Deodorant Spray for Men, 200 ml | ORSC MAKEYON');
  assert.equal(cleaned.images[0].alt, 'Brut Original Deodorant Spray for Men, 200 ml packshot image');
});
