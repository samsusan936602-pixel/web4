import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildAuthorizedBeautyDemoRecords } from '../ingest/demo-beauty-source.mjs';
import { evaluateImageQuality } from '../ingest/image-quality.mjs';
import { runIngest } from '../ingest/ingest-products.mjs';
import { normalizeSourceProducts } from '../ingest/normalize-product.mjs';

const validImages = [
  {
    src: '/images/products/generated/quiet-gel-cleanser-hero.svg',
    alt: 'Quiet Gel Cleanser bottle on a clean clinical surface',
    width: 1400,
    height: 1600,
    qualityScore: 0.94,
    hasWatermark: false,
    sourceUrl: 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser',
    sourceDomain: 'aurelia-labs.local',
    licenseStatus: 'owned_demo',
    sourcePageUrl: 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser/media',
    candidateStatus: 'approved',
    reviewNote: 'Owned demo packshot candidate.',
    imageRole: 'packshot',
    imageHash: 'quiet-gel-cleanser-hero-v1'
  },
  {
    src: '/images/products/generated/quiet-gel-cleanser-texture.svg',
    alt: 'Quiet Gel Cleanser gel texture swatch',
    width: 1200,
    height: 1200,
    qualityScore: 0.9,
    hasWatermark: false,
    sourceUrl: 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser',
    sourceDomain: 'aurelia-labs.local',
    licenseStatus: 'owned_demo',
    sourcePageUrl: 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser/media',
    candidateStatus: 'approved',
    reviewNote: 'Owned demo label reference candidate.',
    imageRole: 'label_reference',
    imageHash: 'quiet-gel-cleanser-texture-v1'
  }
];

function sourceProduct(overrides = {}) {
  return {
    productId: 'BTY-CLN-QUIET-GEL',
    slug: 'quiet-gel-cleanser',
    title: 'Quiet Gel Cleanser',
    description: 'A low-foam daily gel cleanser for a fresh, comfortable skin feel.',
    category: 'Cleansers',
    subcategory: 'Gel Cleanser',
    collection: 'Barrier Basics',
    skinType: ['normal', 'combination', 'oily'],
    concern: ['daily buildup', 'visible shine', 'comfort'],
    format: 'Gel',
    scent: 'Fragrance-free',
    size: '150 ml',
    inci: ['Aqua/Water', 'Glycerin', 'Coco-Glucoside', 'Betaine', 'Panthenol', 'Sodium Benzoate'],
    ingredients: [
      { name: 'Glycerin', inci: 'Glycerin', purpose: 'Humectant' },
      { name: 'Coco-Glucoside', inci: 'Coco-Glucoside', purpose: 'Gentle cleansing agent' },
      { name: 'Panthenol', inci: 'Panthenol', purpose: 'Skin-conditioning agent' }
    ],
    benefitClaims: [
      { copy: 'Leaves skin feeling clean without a tight after-feel.', evidenceLevel: 'owned_demo_rationale' },
      { copy: 'Supports a soft, comfortable skin feel after rinsing.', evidenceLevel: 'product_specification' }
    ],
    usageDirections: 'Massage onto damp skin for 30 seconds, then rinse thoroughly.',
    warnings: ['For external use only.', 'Avoid direct contact with eyes.', 'Discontinue use if irritation occurs.'],
    allergens: ['No added fragrance allergens in this demo formula.'],
    batchTraceability: {
      lotCodeRequired: true,
      pao: '12M',
      madeFor: 'ORSC MAKEYON INC'
    },
    sku: 'AUR-CLN-QGC-150',
    price: 28,
    compareAtPrice: 34,
    variants: [
      {
        variantId: 'BTY-CLN-QUIET-GEL-150',
        sku: 'AUR-CLN-QGC-150',
        optionName: 'Size',
        optionValue: '150 ml',
        price: 28,
        compareAtPrice: 34,
        inventoryPolicy: 'demo_in_stock'
      },
      {
        variantId: 'BTY-CLN-QUIET-GEL-60',
        sku: 'AUR-CLN-QGC-060',
        optionName: 'Size',
        optionValue: '60 ml',
        price: 16,
        compareAtPrice: 20,
        inventoryPolicy: 'demo_limited'
      }
    ],
    images: validImages,
    specs: {
      phRange: '5.2-5.8',
      texture: 'Clear gel',
      packaging: 'Recyclable pump bottle'
    },
    seoTitle: 'Quiet Gel Cleanser | ORSC MAKEYON',
    seoDescription: 'A low-foam daily gel cleanser for a fresh, comfortable skin feel.',
    sourceUrl: 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser',
    sourceDomain: 'aurelia-labs.local',
    licenseStatus: 'owned_demo',
    ...overrides
  };
}

test('image quality rejects unclear or unaudited assets before catalog import', () => {
  assert.equal(evaluateImageQuality(validImages[0]).ok, true);

  const lowQuality = evaluateImageQuality({
    ...validImages[0],
    width: 720,
    height: 680,
    qualityScore: 0.61
  });
  assert.equal(lowQuality.ok, false);
  assert.deepEqual(lowQuality.reasons, ['image_too_small', 'quality_score_too_low']);

  const unaudited = evaluateImageQuality({
    ...validImages[0],
    sourceUrl: '',
    sourceDomain: '',
    licenseStatus: 'unknown'
  });
  assert.equal(unaudited.ok, false);
  assert.ok(unaudited.reasons.includes('missing_source_url'));
  assert.ok(unaudited.reasons.includes('missing_source_domain'));
  assert.ok(unaudited.reasons.includes('license_not_approved'));

  const watermarked = evaluateImageQuality({ ...validImages[0], hasWatermark: true });
  assert.equal(watermarked.ok, false);
  assert.ok(watermarked.reasons.includes('watermark_detected'));
});

test('normalizes authorized beauty products into storefront-compatible catalog records', () => {
  const { products, report } = normalizeSourceProducts([sourceProduct()], {
    now: '2026-07-06T08:00:00.000Z'
  });

  assert.equal(report.importedCount, 1);
  assert.equal(report.rejectedCount, 0);
  assert.equal(products[0].slug, 'quiet-gel-cleanser');
  assert.equal(products[0].productId, 'BTY-CLN-QUIET-GEL');
  assert.equal(products[0].category, 'Cleansers');
  assert.deepEqual(products[0].skinType, ['normal', 'combination', 'oily']);
  assert.deepEqual(products[0].concern, ['daily buildup', 'visible shine', 'comfort']);
  assert.equal(products[0].format, 'Gel');
  assert.equal(products[0].scent, 'Fragrance-free');
  assert.equal(products[0].size, '150 ml');
  assert.ok(products[0].inci.includes('Glycerin'));
  assert.equal(products[0].ingredients[0].purpose, 'Humectant');
  assert.equal(products[0].variants[0].selectedOptions.Size, '150 ml');
  assert.equal(products[0].images.length, 2);
  assert.equal(products[0].gallery.length, 2);
  assert.equal(products[0].primaryImage.src, validImages[0].src);
  assert.equal(products[0].primaryImage.imageRole, 'packshot');
  assert.equal(products[0].labelImage.src, validImages[1].src);
  assert.equal(products[0].labelImage.imageRole, 'label_reference');
  assert.equal(products[0].images[0].sourceUrl, 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser');
  assert.equal(products[0].images[0].sourcePageUrl, 'internal://aurelia-labs/demo-feed/quiet-gel-cleanser/media');
  assert.equal(products[0].images[0].candidateStatus, 'approved');
  assert.equal(products[0].images[0].reviewNote, 'Owned demo packshot candidate.');
  assert.equal(products[0].images[0].ingestedAt, '2026-07-06T08:00:00.000Z');
  assert.equal(products[0].audit.sourceDomain, 'aurelia-labs.local');
  assert.equal(products[0].batchTraceability.pao, '12M');
  assert.equal(products[0].specs.phRange, '5.2-5.8');
});

test('rejects products with missing required fields or too few approved images', () => {
  const { products, report } = normalizeSourceProducts([
    sourceProduct({ title: '', images: [validImages[0]] })
  ], { now: '2026-07-06T08:00:00.000Z' });

  assert.equal(products.length, 0);
  assert.equal(report.importedCount, 0);
  assert.equal(report.rejectedCount, 1);
  assert.deepEqual(report.rejections[0].reasons, ['missing_title', 'too_few_approved_images']);
  assert.deepEqual(report.missingFields[0].fields, ['title']);
});

test('rejects public ecommerce images when their identity does not match the product', () => {
  const mismatchedImages = validImages.map((image, index) => ({
    ...image,
    src: `/images/products/real/cerave-hydrating-cleanser-${index}.png`,
    alt: 'Ponds dry skin cream product packshot',
    sourceUrl: `https://ponds.us/cdn/shop/files/dry-skin-cream-${index}.png`,
    sourcePageUrl: 'https://ponds.us/products/dry-skin-cream',
    sourceDomain: 'ponds.us',
    licenseStatus: 'public_ecommerce_image',
    imageHash: `ponds-cerave-mismatch-${index}`
  }));

  const { products, report } = normalizeSourceProducts([
    sourceProduct({
      productId: 'OBF-CLN-3337875597180',
      slug: 'cerave-hydrating-cleanser-3337875597180',
      title: 'CeraVe Hydrating Cleanser',
      vendor: 'CeraVe',
      sku: 'OBF-3337875597180',
      images: mismatchedImages
    })
  ], { now: '2026-07-06T08:00:00.000Z' });

  assert.equal(products.length, 0);
  assert.equal(report.importedCount, 0);
  assert.equal(report.rejectedCount, 1);
  assert.ok(report.rejections[0].reasons.includes('image_identity_mismatch'));
  assert.ok(report.rejections[0].reasons.includes('too_few_approved_images'));
});

test('rejects raw source photos that are not product-only storefront assets', () => {
  const rawSourceImages = validImages.map((image, index) => ({
    ...image,
    src: `/images/products/open-beauty-facts/upandup-original-dry-skin-moisturizer-0371661822677-${index}.jpg`,
    alt: 'Up&Up original dry skin moisturizer bottle photo',
    sourceUrl: `https://world.openbeautyfacts.org/images/products/037/166/182/2677/front_${index}.jpg`,
    sourcePageUrl: 'https://world.openbeautyfacts.org/product/0371661822677',
    sourceDomain: 'world.openbeautyfacts.org',
    licenseStatus: 'open_beauty_facts_cc_by_sa',
    imageHash: `raw-upandup-source-photo-${index}`
  }));

  const { products, report } = normalizeSourceProducts([
    sourceProduct({
      productId: 'OBF-MOI-0371661822677',
      slug: 'upandup-original-dry-skin-moisturizer-0371661822677',
      title: 'Up&Up original dry skin moisturizer',
      vendor: 'Up&Up',
      sku: 'OBF-0371661822677',
      images: rawSourceImages
    })
  ], { now: '2026-07-06T08:00:00.000Z' });

  assert.equal(products.length, 0);
  assert.equal(report.importedCount, 0);
  assert.equal(report.rejectedCount, 1);
  assert.ok(report.rejections[0].reasons.includes('raw_source_product_photo'));
  assert.ok(report.rejections[0].reasons.includes('too_few_approved_images'));
});

test('reports duplicate SKUs and duplicate image hashes without importing unsafe duplicates', () => {
  const duplicateSku = sourceProduct({
    productId: 'BTY-CLN-QUIET-GEL-2',
    slug: 'quiet-gel-cleanser-refill',
    title: 'Quiet Gel Cleanser Refill',
    sku: 'AUR-CLN-QGC-150',
    variants: [
      {
        variantId: 'BTY-CLN-QUIET-GEL-2-150',
        sku: 'AUR-CLN-QGC-150',
        optionName: 'Size',
        optionValue: '150 ml',
        price: 26,
        compareAtPrice: 32,
        inventoryPolicy: 'demo_in_stock'
      },
      {
        variantId: 'BTY-CLN-QUIET-GEL-2-250',
        sku: 'AUR-CLN-QGC-250',
        optionName: 'Size',
        optionValue: '250 ml',
        price: 38,
        compareAtPrice: 44,
        inventoryPolicy: 'demo_in_stock'
      }
    ],
    images: validImages.map((image, index) => ({
      ...image,
      src: image.src.replace('quiet-gel-cleanser', 'quiet-gel-cleanser-refill'),
      imageHash: index === 0 ? 'quiet-gel-cleanser-hero-v1' : `quiet-gel-cleanser-refill-${index}`
    }))
  });

  const { products, report } = normalizeSourceProducts([sourceProduct(), duplicateSku], {
    now: '2026-07-06T08:00:00.000Z'
  });

  assert.equal(products.length, 1);
  assert.equal(report.importedCount, 1);
  assert.equal(report.rejectedCount, 1);
  assert.deepEqual(report.duplicateSkus, ['AUR-CLN-QGC-150']);
  assert.deepEqual(report.duplicateImageHashes, ['quiet-gel-cleanser-hero-v1']);
  assert.ok(report.rejections[0].reasons.includes('duplicate_sku'));
  assert.ok(report.rejections[0].reasons.includes('duplicate_image_hash'));
});

test('ingest CLI writes generated beauty products module and readable report', async () => {
  const tempDir = await mkdtemp(path.join(tmpdir(), 'aurelia-beauty-ingest-'));
  try {
    const sourceDir = path.join(tempDir, 'sources');
    const outputDir = path.join(tempDir, 'output');
    await mkdir(sourceDir, { recursive: true });
    await writeFile(path.join(sourceDir, 'feed.json'), JSON.stringify([sourceProduct()], null, 2));

    const result = await runIngest({
      sourceDir,
      outputDir,
      now: '2026-07-06T08:00:00.000Z',
      writeImages: false
    });

    const generated = await readFile(path.join(outputDir, 'products.generated.mjs'), 'utf8');
    const publicGenerated = await readFile(path.join(outputDir, 'products.public.generated.mjs'), 'utf8');
    const report = JSON.parse(await readFile(path.join(outputDir, 'ingest-report.json'), 'utf8'));
    const mediaManifest = JSON.parse(await readFile(path.join(outputDir, 'supplier-image-candidates.generated.json'), 'utf8'));

    assert.equal(result.report.importedCount, 1);
    assert.match(generated, /export const generatedProducts = /);
    assert.match(generated, /Quiet Gel Cleanser/);
    assert.match(publicGenerated, /export const publicGeneratedProducts = /);
    assert.match(publicGenerated, /Quiet Gel Cleanser/);
    assert.equal(publicGenerated.includes('sourceUrl'), false);
    assert.equal(publicGenerated.includes('sourcePageUrl'), false);
    assert.equal(publicGenerated.includes('sourceDomain'), false);
    assert.equal(publicGenerated.includes('licenseStatus'), false);
    assert.equal(publicGenerated.includes('candidateStatus'), false);
    assert.equal(publicGenerated.includes('reviewNote'), false);
    assert.equal(publicGenerated.includes('internal://'), false);
    assert.match(publicGenerated, /primaryImage/);
    assert.match(publicGenerated, /labelImage/);
    assert.match(publicGenerated, /imageRole/);
    assert.equal(report.importedCount, 1);
    assert.deepEqual(report.duplicateSkus, []);
    assert.equal(mediaManifest.products.length, 1);
    assert.equal(mediaManifest.products[0].slug, 'quiet-gel-cleanser');
    assert.equal(mediaManifest.products[0].images[0].sourceDomain, 'aurelia-labs.local');
    assert.equal(mediaManifest.products[0].images[0].candidateStatus, 'approved');
    assert.equal(mediaManifest.products[0].images[0].reviewNote, 'Owned demo packshot candidate.');
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('authorized beauty demo source provides at least 25 products per category', () => {
  const records = buildAuthorizedBeautyDemoRecords();
  const counts = new Map();
  const skus = new Set();
  const imageHashes = new Set();

  for (const record of records) {
    counts.set(record.category, (counts.get(record.category) || 0) + 1);
    assert.equal(skus.has(record.sku), false, `${record.sku} should be unique`);
    skus.add(record.sku);
    assert.ok(record.images.length >= 2, `${record.productId} needs at least two images`);
    assert.ok(record.inci.length >= 4, `${record.productId} needs INCI`);
    assert.ok(record.ingredients.length >= 3, `${record.productId} needs ingredients`);
    for (const image of record.images) {
      assert.ok(image.sourceUrl, `${record.productId} image needs sourceUrl`);
      assert.ok(image.sourceDomain, `${record.productId} image needs sourceDomain`);
      assert.ok(image.licenseStatus, `${record.productId} image needs licenseStatus`);
      assert.equal(imageHashes.has(image.imageHash), false, `${image.imageHash} should be unique`);
      imageHashes.add(image.imageHash);
    }
  }

  assert.deepEqual([...counts.keys()].sort(), ['Body Care', 'Cleansers', 'Deodorant', 'Moisturizers', 'Scalp Care', 'Serums']);
  for (const [category, count] of counts) {
    assert.ok(count >= 25, `${category} should have at least 25 products`);
  }
});
