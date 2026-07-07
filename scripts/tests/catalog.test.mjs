import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ALLOWED_CATEGORIES,
  bannedClaimTerms,
  policies,
  products,
  publicProductForStructuredData
} from '../../src/lib/catalog.mjs';
import { internalProducts, validateCatalogForCompliance } from '../../src/lib/catalog-internal.mjs';
import { COMMERCE_ENDPOINTS, buildCheckoutDraft, buildPrivacyConsentContract } from '../../src/lib/commerce-contracts.mjs';

const expectedCategories = ['Cleansers', 'Serums', 'Moisturizers', 'Body Care', 'Scalp Care', 'Deodorant'];
const requiredPolicySlugs = [
  'shipping',
  'returns',
  'privacy',
  'terms',
  'accessibility',
  'california-privacy',
  'do-not-sell-share',
  'cookie-policy',
  'contact',
  'order-cancellations',
  'marketing-communications',
  'prop-65',
  'ingredient-standards',
  'claims-substantiation',
  'product-issue-reporting',
  'intellectual-property'
];
const publicAuditFields = ['sourceUrl', 'sourcePageUrl', 'sourceDomain', 'licenseStatus', 'ingestedAt', 'imageHash', 'qualityScore', 'audit', 'candidateStatus', 'reviewNote'];

function publicImagePath(src) {
  assert.ok(src.startsWith('/'), `image path should be public-root relative: ${src}`);
  return path.join(process.cwd(), 'public', src.slice(1));
}

test('public catalog only uses approved clean beauty categories with at least 25 products each', () => {
  assert.deepEqual(ALLOWED_CATEGORIES, expectedCategories);
  const counts = new Map(expectedCategories.map((category) => [category, 0]));

  for (const product of products) {
    assert.ok(counts.has(product.category), `${product.slug} uses unapproved category ${product.category}`);
    counts.set(product.category, counts.get(product.category) + 1);
  }

  for (const [category, count] of counts) {
    assert.equal(count, 25, `${category} should have exactly 25 products`);
  }
  assert.equal(products.length, 150, 'beauty catalog should include exactly 150 products');
});

test('beauty products expose formula fields and approved internal audit images', () => {
  const result = validateCatalogForCompliance(internalProducts);
  assert.deepEqual(result.categoryViolations, []);
  assert.deepEqual(result.imageViolations, []);
  assert.deepEqual(result.variantViolations, []);
  assert.deepEqual(result.claimViolations, []);

  for (const product of internalProducts) {
    assert.ok(product.productId, `${product.slug} needs productId`);
    assert.ok(product.skinType.length > 0, `${product.slug} needs skinType`);
    assert.ok(product.concern.length > 0, `${product.slug} needs concern`);
    assert.ok(product.format, `${product.slug} needs format`);
    assert.ok(product.size, `${product.slug} needs size`);
    assert.ok(product.inci.length >= 4, `${product.slug} needs INCI list`);
    assert.ok(product.ingredients.length >= 3, `${product.slug} needs ingredients`);
    assert.ok(product.usageDirections, `${product.slug} needs usage directions`);
    assert.ok(product.warnings.length > 0, `${product.slug} needs warnings`);
    assert.ok(product.allergens.length > 0, `${product.slug} needs allergens`);
    assert.ok(product.batchTraceability?.lotCodeRequired, `${product.slug} needs batch traceability`);
    assert.ok(product.specs && Object.keys(product.specs).length > 0, `${product.slug} needs specs`);
    assert.ok(product.images.length >= 2, `${product.slug} needs at least two images`);

    for (const image of product.images) {
      assert.ok(image.width >= 1000 || image.height >= 1000, `${product.slug} image should be high resolution`);
      assert.ok(image.sourceUrl, `${product.slug} image needs internal sourceUrl`);
      assert.ok(image.sourceDomain, `${product.slug} image needs internal sourceDomain`);
      assert.ok(image.licenseStatus, `${product.slug} image needs licenseStatus`);
      assert.ok(image.ingestedAt, `${product.slug} image needs ingestedAt`);
      assert.ok(image.imageHash, `${product.slug} image needs imageHash`);
    }
  }
});

test('cosmetic claims avoid medical and OTC claim language', () => {
  const serialized = JSON.stringify(internalProducts).toLowerCase();
  for (const term of bannedClaimTerms) {
    assert.equal(serialized.includes(term.toLowerCase()), false, `catalog should not include banned claim term: ${term}`);
  }
});

test('every cosmetic benefit claim has an allowed evidence level', () => {
  const allowed = new Set(['product_specification', 'supplier_documentation', 'commercial_license', 'manual_review', 'owned_demo_rationale']);
  for (const product of internalProducts) {
    assert.ok(product.benefitClaims.length > 0, `${product.slug} needs at least one structured claim`);
    for (const claim of product.benefitClaims) {
      assert.ok(claim.copy, `${product.slug} claim needs copy`);
      assert.ok(allowed.has(claim.evidenceLevel), `${product.slug} has invalid evidence level ${claim.evidenceLevel}`);
    }
  }
});

test('real customer options drive beauty variants and SKU display', () => {
  for (const product of internalProducts) {
    assert.ok(product.options.length > 0, `${product.slug} needs customer-selectable options`);
    assert.equal(product.variants.length, product.options[0].values.length, `${product.slug} variant count should match options`);
    for (const variant of product.variants) {
      assert.ok(variant.sku, `${product.slug} variant needs sku`);
      assert.ok(variant.inventoryPolicy, `${product.slug} variant needs inventory policy`);
      assert.ok(Object.keys(variant.selectedOptions).length > 0, `${product.slug} variant needs selected options`);
    }
  }
});

test('public structured product data excludes internal source audit fields and URLs', () => {
  const publicProduct = publicProductForStructuredData(products[0]);
  const serialized = JSON.stringify(publicProduct);

  for (const field of publicAuditFields) {
    assert.equal(serialized.includes(field), false, `structured data should not include ${field}`);
  }
  assert.equal(serialized.includes('internal://'), false);
  assert.equal(serialized.includes(internalProducts[0].audit.sourceUrl), false);
  assert.equal(publicProduct.sku, products[0].variants[0].sku);
});

test('product structured data is complete for static commerce and avoids private or banned terms', () => {
  const publicProduct = publicProductForStructuredData(products[0]);
  const serialized = JSON.stringify(publicProduct).toLowerCase();

  assert.ok(publicProduct.name);
  assert.ok(publicProduct.image.length >= 2);
  assert.ok(publicProduct.brand.name);
  assert.ok(publicProduct.sku);
  assert.ok(publicProduct.offers.length > 0);
  assert.ok(publicProduct.offers.every((offer) => offer['@type'] === 'Offer' && offer.price && offer.priceCurrency && offer.availability));

  for (const field of publicAuditFields) {
    assert.equal(serialized.includes(field.toLowerCase()), false, `structured data should not include ${field}`);
  }
  for (const term of ['supplier', 'sourcepageurl', 'sourcedomain', 'candidateStatus'.toLowerCase(), 'reviewNote'.toLowerCase(), 'medical', 'cure', 'heal', 'spf', 'sunscreen', 'acne treatment', 'eczema treatment']) {
    assert.equal(serialized.includes(term), false, `structured data should not include ${term}`);
  }
});

test('structured product data uses real product vendor when present', () => {
  const publicProduct = publicProductForStructuredData({
    ...products[0],
    vendor: 'CeraVe'
  });

  assert.equal(publicProduct.brand.name, 'CeraVe');
});

test('public storefront catalog excludes internal audit fields', () => {
  const serialized = JSON.stringify(products);

  for (const field of publicAuditFields) {
    assert.equal(serialized.includes(field), false, `public catalog should not include ${field}`);
  }
  assert.equal(serialized.includes('internal://'), false);
  assert.equal(products[0].images[0].src, internalProducts[0].images[0].src);
});

test('public catalog exposes primary and label images without internal source metadata', () => {
  for (const product of products) {
    assert.ok(product.vendor, `${product.slug} should keep the real product vendor`);
    assert.ok(product.primaryImage, `${product.slug} needs primaryImage`);
    assert.ok(product.labelImage, `${product.slug} needs labelImage fallback`);
    assert.equal(product.image, product.primaryImage.src, `${product.slug} legacy image should mirror primaryImage`);
    assert.ok(['packshot', 'lifestyle', 'texture'].includes(product.primaryImage.imageRole), `${product.slug} primaryImage needs a storefront role`);
    assert.equal(product.labelImage.imageRole, 'label_reference', `${product.slug} labelImage should be label_reference`);
    assert.ok(product.primaryImage.src.startsWith('/images/products/'), `${product.slug} should use local product imagery`);
    assert.ok(product.labelImage.src.startsWith('/images/products/open-beauty-facts/'), `${product.slug} should keep Open Beauty Facts label fallback`);

    const publicImages = [product.primaryImage, product.labelImage, ...(product.images || []), ...(product.gallery || [])];
    for (const image of publicImages) {
      const serialized = JSON.stringify(image);
      for (const field of publicAuditFields) {
        assert.equal(serialized.includes(field), false, `${product.slug} public image should not include ${field}`);
      }
    }
  }
});

test('public catalog image files exist and have no stale references', () => {
  const seen = new Set();
  for (const product of products) {
    for (const src of [product.primaryImage?.src, product.labelImage?.src, product.image, ...(product.images || []).map((image) => image.src), ...(product.gallery || []).map((image) => image.src)].filter(Boolean)) {
      if (seen.has(src)) continue;
      seen.add(src);
      assert.equal(existsSync(publicImagePath(src)), true, `missing public image file: ${src}`);
    }
  }
});

test('policy center includes strict clean beauty compliance pages', () => {
  const slugs = new Set(policies.map((policy) => policy.slug));
  for (const slug of requiredPolicySlugs) assert.ok(slugs.has(slug), `missing policy: ${slug}`);
});

test('commerce contracts expose backend-ready checkout, privacy, and support endpoints', () => {
  assert.equal(COMMERCE_ENDPOINTS.checkout.path, '/api/checkout');
  assert.equal(COMMERCE_ENDPOINTS.privacyConsent.path, '/api/privacy/consent');
  assert.equal(COMMERCE_ENDPOINTS.adverseEvent.path, '/api/support/adverse-event');
  const draft = buildCheckoutDraft([{ productId: 'x', variantId: 'v', sku: 'SKU', title: 'Item', quantity: 2, unitPrice: 30 }]);
  assert.equal(draft.status, 'backend_required');
  assert.equal(draft.subtotal, 60);
  const consent = buildPrivacyConsentContract({ analytics: true, marketing: false });
  assert.equal(consent.payload.headlessStorefront, true);
});
