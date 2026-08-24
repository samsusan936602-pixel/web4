import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { publicGeneratedProducts } from '../ingest/output/products.public.generated.mjs';

const EXPECTED_IDENTITY_HASH = '465c53e565c18466bcc764e0aa9bee7a4e902af93ab919f5d062b473e0d9c0c3';
const MOJIBAKE = /[茅鈥脿莽猫卯谩枚脟谋艧盲�]|invicible/i;
const MECHANICAL_COPY = /\bis an? .* in the .* edit with\b|chosen for routine fit|clear label review/i;
const NON_ENGLISH_PRODUCT_WORDS = /\b(corporelle|shampooing|anti-transpirant|dissolvant|homme|femme|sans sels)\b/i;

function identityHash(products) {
  const identity = products.map((product) => ({
    productId: product.productId,
    sku: product.sku,
    slug: product.slug,
    price: product.price,
    variants: product.variants,
    image: product.image,
    images: product.images?.map((image) => image.src)
  }));
  return crypto.createHash('sha256').update(JSON.stringify(identity)).digest('hex');
}

function publicText(product) {
  return [
    product.title,
    product.vendor,
    product.description,
    product.seoTitle,
    product.seoDescription,
    product.primaryImage?.alt,
    product.labelImage?.alt,
    ...(product.images || []).map((image) => image.alt),
    ...(product.gallery || []).map((image) => image.alt)
  ].filter(Boolean).join(' ');
}

test('catalog cleanup preserves stable commerce identity', () => {
  assert.equal(identityHash(publicGeneratedProducts), EXPECTED_IDENTITY_HASH);
});

test('all shopper-facing product copy is free of mojibake and known typos', () => {
  for (const product of publicGeneratedProducts) {
    assert.doesNotMatch(publicText(product), MOJIBAKE, `${product.sku} contains corrupted copy`);
  }
});

test('all catalog descriptions avoid the old mechanical ingest template', () => {
  for (const product of publicGeneratedProducts) {
    assert.ok(product.description?.trim(), `${product.sku} needs a description`);
    assert.doesNotMatch(product.description, MECHANICAL_COPY, `${product.sku} still uses mechanical copy`);
  }
});

test('all product titles use English merchandising terms', () => {
  for (const product of publicGeneratedProducts) {
    assert.doesNotMatch(product.title, NON_ENGLISH_PRODUCT_WORDS, `${product.sku} contains untranslated product wording`);
    assert.notEqual(product.title.toLowerCase(), product.vendor.toLowerCase(), `${product.sku} needs a product name beyond the brand`);
  }
});

test('all image alternatives are present and clean', () => {
  for (const product of publicGeneratedProducts) {
    const alternatives = [
      product.primaryImage?.alt,
      product.labelImage?.alt,
      ...(product.images || []).map((image) => image.alt),
      ...(product.gallery || []).map((image) => image.alt)
    ];
    assert.ok(alternatives.length >= 2, `${product.sku} needs image alternatives`);
    for (const alternative of alternatives) {
      assert.ok(alternative?.trim(), `${product.sku} has an empty image alternative`);
      assert.doesNotMatch(alternative, MOJIBAKE, `${product.sku} has a corrupted image alternative`);
    }
  }
});
