import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  buildAcceptedOpenBeautyFactsRecords,
  fetchCategoryRawProducts,
  fetchJsonWithRetry,
  buildOpenBeautyFactsSearchUrl,
  removeUnreferencedOpenBeautyFactsImages,
  readJpegDimensions,
  uniqueByCode
} from '../ingest/fetch-open-beauty-facts.mjs';

test('Open Beauty Facts search URL requests only storefront-safe fields', () => {
  const url = buildOpenBeautyFactsSearchUrl('cleanser', 2, 50);

  assert.equal(url.origin, 'https://world.openbeautyfacts.org');
  assert.equal(url.pathname, '/cgi/search.pl');
  assert.equal(url.searchParams.get('search_terms'), 'cleanser');
  assert.equal(url.searchParams.get('page'), '2');
  assert.equal(url.searchParams.get('page_size'), '50');
  assert.ok(url.searchParams.get('fields').includes('image_front_url'));
  assert.ok(url.searchParams.get('fields').includes('ingredients_text_en'));
});

test('uniqueByCode keeps deterministic first records only', () => {
  const records = uniqueByCode([{ code: '1', name: 'first' }, { code: '1', name: 'second' }, { code: '2', name: 'third' }]);

  assert.deepEqual(records.map((record) => record.name), ['first', 'third']);
});

test('readJpegDimensions extracts SOF image size', () => {
  const jpeg = Buffer.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x11, 0x08, 0x06, 0x40, 0x04, 0xb0, 0x03, 0x01, 0x22, 0x00,
    0xff, 0xd9
  ]);

  assert.deepEqual(readJpegDimensions(jpeg), { width: 1200, height: 1600 });
});

test('removes stale Open Beauty Facts images after a replacement fetch', async () => {
  const tempDir = await mkdtemp(path.join(tmpdir(), 'aurelia-obf-images-'));
  try {
    const publicDir = path.join(tempDir, 'open-beauty-facts');
    await mkdir(publicDir, { recursive: true });
    await writeFile(path.join(publicDir, 'keep-front.jpg'), 'current');
    await writeFile(path.join(publicDir, 'keep-detail.jpg'), 'current');
    await writeFile(path.join(publicDir, 'stale-front.jpg'), 'old');
    await writeFile(path.join(publicDir, 'readme.txt'), 'not an image');

    await removeUnreferencedOpenBeautyFactsImages(publicDir, [{
      images: [
        { src: '/images/products/open-beauty-facts/keep-front.jpg' },
        { src: '/images/products/open-beauty-facts/keep-detail.jpg' }
      ]
    }]);

    const remaining = (await readdir(publicDir)).sort();
    assert.deepEqual(remaining, ['keep-detail.jpg', 'keep-front.jpg', 'readme.txt']);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('accepts Open Beauty Facts records with bounded concurrent image checks', async () => {
  let inFlight = 0;
  let maxInFlight = 0;
  const rawProducts = ['1', '2', '3'].map((code) => ({
    code,
    product_name_en: `Gentle Cleanser ${code}`,
    brands: 'Demo Brand',
    categories: 'Cleansers',
    image_front_url: `https://images.openbeautyfacts.org/${code}.jpg`,
    ingredients_text_en: 'Aqua, Water, Glycerin, Cetearyl Alcohol, Tocopherol',
    quantity: '100 ml',
    url: `https://world.openbeautyfacts.org/product/${code}`
  }));

  const accepted = await buildAcceptedOpenBeautyFactsRecords(rawProducts, {
    category: 'Cleansers',
    perCategory: 2,
    publicImageDir: 'unused',
    imageConcurrency: 2,
    downloadImage: async () => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      return { width: 1200, height: 1600 };
    }
  });

  assert.deepEqual(accepted.map((record) => record.productId), ['OBF-CLN-1', 'OBF-CLN-2']);
  assert.equal(maxInFlight, 2);
});

test('retries transient Open Beauty Facts JSON aborts', async () => {
  let attempts = 0;

  const result = await fetchJsonWithRetry('https://world.openbeautyfacts.org/cgi/search.pl', {
    retries: 2,
    requestJson: async () => {
      attempts += 1;
      if (attempts === 1) {
        throw new DOMException('This operation was aborted', 'AbortError');
      }
      return { products: [{ code: '1' }] };
    }
  });

  assert.deepEqual(result, { products: [{ code: '1' }] });
  assert.equal(attempts, 2);
});

test('skips failed Open Beauty Facts search pages instead of aborting a replacement fetch', async () => {
  const products = await fetchCategoryRawProducts('Cleansers', {
    pagesPerTerm: 1,
    onPageError: () => {},
    requestJson: async () => {
      throw new DOMException('This operation was aborted', 'AbortError');
    }
  });

  assert.deepEqual(products, []);
});
