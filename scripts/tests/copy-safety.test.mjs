import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { publicGeneratedProducts } from '../ingest/output/products.public.generated.mjs';

const shopperFacingFiles = [
  'src/components/StorefrontClient.tsx',
  'src/components/ProductDetailClient.tsx',
  'src/components/CategoryProductGridClient.tsx',
  'src/lib/catalog.mjs',
  'scripts/ingest/output/products.public.generated.mjs'
];

const privateCompanyPhrases = [
  'ORRIN SCOTT MACKEY',
  '1 Letterman Drive',
  '20260708172752-',
  'routing account',
  'ACC account'
];

const engineeringPhrases = [
  'backend-ready',
  'local ingest',
  'static storefront demo',
  'real-product preview',
  'audited real-product previews',
  'prepared for routine discovery',
  'Merchandising evidence',
  'INCI and ingredient file'
];

test('shopper-facing storefront copy avoids engineering preview language', async () => {
  for (const file of shopperFacingFiles) {
    const contents = await readFile(file, 'utf8');
    for (const phrase of engineeringPhrases) {
      assert.equal(contents.includes(phrase), false, `${file} should not expose "${phrase}"`);
    }
  }
});

test('public storefront excludes officer and banking information', async () => {
  for (const file of shopperFacingFiles) {
    const contents = await readFile(file, 'utf8');
    for (const phrase of privateCompanyPhrases) {
      assert.equal(contents.toLowerCase().includes(phrase.toLowerCase()), false, `${file} should not expose private company phrase "${phrase}"`);
    }
  }
});

test('public catalog descriptions use natural shopper-facing language', () => {
  for (const product of publicGeneratedProducts) {
    assert.ok(product.description?.trim(), `${product.slug} should have a description`);
    assert.doesNotMatch(product.description, /preview|prepared for routine discovery|real cosmetic product entry|chosen for routine fit|clear label review/i, `${product.slug} should not read like ingest copy`);
  }
});
