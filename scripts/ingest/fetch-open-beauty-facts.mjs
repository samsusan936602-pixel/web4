import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  normalizeOpenBeautyFactsProduct,
  openBeautyFactsImageSource
} from './open-beauty-facts-source.mjs';
import { runIngest } from './ingest-products.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const OPEN_BEAUTY_FACTS_FIELDS = [
  'code',
  'product_name',
  'product_name_en',
  'brands',
  'categories',
  'categories_tags',
  'image_front_url',
  'image_url',
  'selected_images',
  'ingredients_text',
  'ingredients_text_en',
  'allergens_tags',
  'quantity',
  'url',
  'completeness',
  'states_tags'
];

export const CATEGORY_SEARCH_TERMS = {
  Cleansers: ['cleanser', 'face cleanser', 'cleansing gel', 'cleansing cream'],
  Serums: ['serum', 'face serum', 'hydrating serum'],
  Moisturizers: ['moisturizer', 'face cream', 'moisturising cream'],
  'Body Care': ['body lotion', 'body wash', 'body cream'],
  'Scalp Care': ['shampoo', 'scalp', 'hair serum'],
  Deodorant: ['deodorant', 'roll on deodorant']
};

const USER_AGENT = 'AureliaLabsDemo/1.0 (static catalog import; contact: local-preview@example.invalid)';

export function buildOpenBeautyFactsSearchUrl(term, page = 1, pageSize = 50) {
  const url = new URL('https://world.openbeautyfacts.org/cgi/search.pl');
  url.searchParams.set('search_terms', term);
  url.searchParams.set('search_simple', '1');
  url.searchParams.set('action', 'process');
  url.searchParams.set('json', '1');
  url.searchParams.set('page', String(page));
  url.searchParams.set('page_size', String(pageSize));
  url.searchParams.set('fields', OPEN_BEAUTY_FACTS_FIELDS.join(','));
  return url;
}

export function uniqueByCode(records = []) {
  const seen = new Set();
  const unique = [];
  for (const record of records) {
    const code = String(record?.code || record?._id || '').trim();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    unique.push(record);
  }
  return unique;
}

export function readJpegDimensions(buffer) {
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) break;
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7)
      };
    }
    offset += 2 + length;
  }
  return { width: 0, height: 0 };
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Number(options.timeoutMs) || 10000);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) }
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchJson(url) {
  const response = await fetchWithTimeout(url);
  if (!response.ok) throw new Error(`Open Beauty Facts request failed ${response.status}: ${url}`);
  return response.json();
}

export async function fetchJsonWithRetry(url, options = {}) {
  const retries = Number(options.retries) || 2;
  const requestJson = options.requestJson || fetchJson;
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await requestJson(url);
    } catch (error) {
      lastError = error;
      if (attempt >= retries) break;
    }
  }

  throw lastError;
}

async function fetchBuffer(url, options = {}) {
  const response = await fetchWithTimeout(url, { timeoutMs: options.timeoutMs || 10000 });
  if (!response.ok) throw new Error(`Image request failed ${response.status}: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

export async function fetchCategoryRawProducts(category, { pageSize = 50, pagesPerTerm = 2, requestJson, onPageError = console.warn } = {}) {
  const terms = CATEGORY_SEARCH_TERMS[category] || [category];
  const found = [];
  for (const term of terms) {
    for (let page = 1; page <= pagesPerTerm; page += 1) {
      const url = buildOpenBeautyFactsSearchUrl(term, page, pageSize);
      try {
        const data = await fetchJsonWithRetry(url, { requestJson });
        found.push(...(Array.isArray(data.products) ? data.products : []));
      } catch (error) {
        onPageError(`Skipping ${category} search page "${term}" ${page}: ${error.message}`);
      }
    }
  }
  return uniqueByCode(found);
}

function publicPathToFile(publicPath, publicDir) {
  return path.join(publicDir, publicPath.replace(/^\/images\/products\/open-beauty-facts\//, ''));
}

export async function removeUnreferencedOpenBeautyFactsImages(publicDir, records = []) {
  const referenced = new Set();
  for (const record of records) {
    for (const image of Array.isArray(record.images) ? record.images : []) {
      const src = String(image?.src || '').trim();
      if (src.startsWith('/images/products/open-beauty-facts/')) {
        referenced.add(path.basename(src));
      }
    }
  }

  const entries = await readdir(publicDir, { withFileTypes: true });
  await Promise.all(entries
    .filter((entry) => entry.isFile())
    .filter((entry) => /\.(jpe?g|png|webp)$/i.test(entry.name))
    .filter((entry) => !referenced.has(entry.name))
    .map((entry) => rm(path.join(publicDir, entry.name), { force: true })));
}

async function downloadProductImages(raw, publicDir, options = {}) {
  const source = openBeautyFactsImageSource(raw);
  const frontPath = publicPathToFile(source.publicFrontPath, publicDir);
  const detailPath = publicPathToFile(source.publicDetailPath, publicDir);
  let frontBuffer;

  try {
    frontBuffer = await fetchBuffer(source.originalUrl, { timeoutMs: options.imageTimeoutMs || 5000 });
  } catch {
    frontBuffer = await fetchBuffer(source.displayUrl, { timeoutMs: options.imageTimeoutMs || 5000 });
  }

  const dimensions = readJpegDimensions(frontBuffer);
  if (dimensions.width < 1000 && dimensions.height < 1000) return null;

  await writeFile(frontPath, frontBuffer);
  await writeFile(detailPath, frontBuffer);
  return dimensions;
}

export async function buildAcceptedOpenBeautyFactsRecords(rawProducts = [], options = {}) {
  const category = options.category;
  const perCategory = Number(options.perCategory) || 25;
  const publicImageDir = options.publicImageDir;
  const usedCodes = options.usedCodes || new Set();
  const imageConcurrency = Math.max(1, Number(options.imageConcurrency) || 6);
  const downloadImage = options.downloadImage || downloadProductImages;
  const accepted = [];
  const candidates = [];

  for (const raw of rawProducts) {
    const code = String(raw?.code || raw?._id || '').trim();
    if (!code || usedCodes.has(code)) continue;
    const preliminary = normalizeOpenBeautyFactsProduct(raw, { category, index: candidates.length });
    if (!preliminary) continue;
    candidates.push({ code, raw });
  }

  for (let offset = 0; offset < candidates.length && accepted.length < perCategory; offset += imageConcurrency) {
    const batch = candidates.slice(offset, offset + imageConcurrency);
    const results = await Promise.all(batch.map(async (candidate) => {
      try {
        const imageDimensions = await downloadImage(candidate.raw, publicImageDir, options);
        return imageDimensions ? { ...candidate, imageDimensions } : null;
      } catch {
        return null;
      }
    }));

    for (const result of results) {
      if (accepted.length >= perCategory) break;
      if (!result || usedCodes.has(result.code)) continue;
      const record = normalizeOpenBeautyFactsProduct(result.raw, {
        category,
        index: accepted.length,
        imageDimensions: result.imageDimensions
      });
      if (!record) continue;
      accepted.push(record);
      usedCodes.add(result.code);
    }
  }

  return accepted;
}

export async function buildRealOpenBeautyFactsSource(options = {}) {
  const perCategory = Number(options.perCategory) || 25;
  const sourcePath = options.sourcePath || path.join(__dirname, 'sources', 'open-beauty-facts-real.json');
  const publicImageDir = options.publicImageDir || path.resolve(__dirname, '..', '..', 'public', 'images', 'products', 'open-beauty-facts');
  const records = [];
  const report = {};
  const usedCodes = new Set();

  await mkdir(path.dirname(sourcePath), { recursive: true });
  await mkdir(publicImageDir, { recursive: true });

  for (const category of Object.keys(CATEGORY_SEARCH_TERMS)) {
    console.log(`Fetching ${category}...`);
    const rawProducts = await fetchCategoryRawProducts(category, options);
    const accepted = await buildAcceptedOpenBeautyFactsRecords(rawProducts, {
      ...options,
      category,
      perCategory,
      publicImageDir,
      usedCodes
    });
    report[category] = { found: rawProducts.length, accepted: accepted.length };
    console.log(`${category}: accepted ${accepted.length} of ${rawProducts.length}`);
    records.push(...accepted);
  }

  await writeFile(sourcePath, `${JSON.stringify({ products: records, attribution: {
    source: 'Open Beauty Facts',
    dataLicense: 'ODbL-1.0',
    imageLicense: 'CC BY-SA where uploaded by contributors',
    importedAt: new Date().toISOString()
  } }, null, 2)}\n`);
  await removeUnreferencedOpenBeautyFactsImages(publicImageDir, records);

  return { records, report, sourcePath, publicImageDir };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildRealOpenBeautyFactsSource()
    .then(async ({ report }) => {
      console.log(JSON.stringify(report, null, 2));
      await runIngest({ includeGeneratedDemo: false });
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
