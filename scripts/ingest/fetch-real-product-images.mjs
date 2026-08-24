import crypto from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { runIngest } from './ingest-products.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const USER_AGENT = 'Mozilla/5.0 (compatible; AureliaLabsStaticImageImporter/1.0)';
const REQUEST_TIMEOUT_MS = 15000;
const TARGET_DIR = path.resolve(__dirname, '..', '..', 'public', 'images', 'products', 'real');
const SOURCE_PATH = path.join(__dirname, 'sources', 'open-beauty-facts-real.json');
const MANIFEST_PATH = path.join(__dirname, 'output', 'product-image-candidates.generated.json');

const BANNED_CANDIDATE_TERMS = [
  'barcode',
  'ingredient',
  'ingredients',
  'label',
  'back label',
  'back of',
  'rear',
  'watermark',
  'watermarked',
  'hand',
  'hands',
  'bathroom',
  'shelf',
  'counter',
  'review',
  'before after',
  'logo',
  'icon',
  'sprite',
  'placeholder',
  'thumbnail',
  'bundle',
  'gift set'
];

const BANNED_MEDICAL_OR_EDITORIAL_TERMS = [
  'acne',
  'eczema',
  'heal',
  'health',
  'healthy',
  'medical',
  'otc',
  'spf',
  'sunscreen',
  'treatment',
  'cure',
  'blog',
  'magazine',
  'marketplace',
  'article'
];

const STOP_WORDS = new Set([
  'with',
  'for',
  'and',
  'the',
  'product',
  'image',
  'packshot',
  'white',
  'background',
  'retail',
  'size'
]);

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function slugify(value = '') {
  return clean(value).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function quote(value = '') {
  return `"${clean(value).replaceAll('"', '')}"`;
}

function barcodeFrom(product = {}) {
  return clean(product.sku || product.productId || product.slug).match(/\d{8,14}/)?.[0] || '';
}

function candidateText(candidate = {}) {
  return [candidate.image, candidate.title, candidate.url, candidate.source].map(clean).join(' ').toLowerCase();
}

function importantTokens(product = {}) {
  return Array.from(new Set([product.vendor, product.title, product.size, barcodeFrom(product)]
    .map(clean)
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 4 && !STOP_WORDS.has(token))));
}

function extensionFor(contentType = '', imageUrl = '') {
  const lowerType = contentType.toLowerCase();
  if (lowerType.includes('png')) return 'png';
  if (lowerType.includes('webp')) return 'webp';
  if (lowerType.includes('jpeg') || lowerType.includes('jpg')) return 'jpg';
  const ext = new URL(imageUrl).pathname.match(/\.(jpe?g|png|webp)$/i)?.[1]?.toLowerCase();
  return ext === 'jpeg' ? 'jpg' : ext || 'jpg';
}

function hostFor(value = '') {
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export async function analyzeImageCleanliness(buffer) {
  const image = sharp(buffer, { failOn: 'none' });
  const metadata = await image.metadata();
  const width = Math.round(Number(metadata.width) || 0);
  const height = Math.round(Number(metadata.height) || 0);
  const maxDimension = Math.max(width, height);
  const minDimension = Math.min(width, height);
  const { data, info } = await image
    .rotate()
    .resize({ width: 80, height: 80, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let cleanBackgroundPixels = 0;
  let borderCleanPixels = 0;
  let borderPixels = 0;
  let skinLikePixels = 0;
  const totalPixels = info.width * info.height;
  const border = Math.max(2, Math.round(Math.min(info.width, info.height) * 0.12));

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const offset = (y * info.width + x) * info.channels;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const a = data[offset + 3];
      const isTransparent = a < 18;
      const isNearWhite = r > 236 && g > 236 && b > 236;
      const isClean = isTransparent || isNearWhite;
      const isBorder = x < border || y < border || x >= info.width - border || y >= info.height - border;
      if (isClean) cleanBackgroundPixels += 1;
      if (isBorder) {
        borderPixels += 1;
        if (isClean) borderCleanPixels += 1;
      }
      if (r > 145 && g > 85 && b > 55 && r > g * 1.08 && g > b * 1.05) skinLikePixels += 1;
    }
  }

  const backgroundCleanRatio = totalPixels ? cleanBackgroundPixels / totalPixels : 0;
  const borderCleanRatio = borderPixels ? borderCleanPixels / borderPixels : 0;
  const skinLikeRatio = totalPixels ? skinLikePixels / totalPixels : 0;
  const ok = maxDimension >= 1000
    && minDimension >= 420
    && borderCleanRatio >= 0.82
    && backgroundCleanRatio >= 0.42
    && skinLikeRatio <= 0.11;

  return {
    ok,
    width,
    height,
    backgroundCleanRatio,
    borderCleanRatio,
    skinLikeRatio,
    reasons: [
      maxDimension < 1000 || minDimension < 420 ? 'image_too_small' : '',
      borderCleanRatio < 0.82 ? 'busy_or_colored_edges' : '',
      backgroundCleanRatio < 0.42 ? 'busy_background' : '',
      skinLikeRatio > 0.11 ? 'likely_hand_or_skin' : ''
    ].filter(Boolean)
  };
}

export function buildProductImageQueries(product = {}) {
  const vendor = clean(product.vendor);
  const title = clean(product.title);
  const size = clean(product.size);
  const barcode = barcodeFrom(product);
  return [
    `${quote(vendor)} ${quote(title)} ${quote(size)} product image packshot white background`,
    `${quote(vendor)} ${quote(title)} product png white background`,
    barcode ? `${quote(barcode)} ${quote(title)} product image` : '',
    `${quote(vendor)} ${quote(title)} ecommerce product image`
  ].filter(Boolean);
}

export function isLikelyCleanProductCandidate(candidate = {}, product = {}) {
  const image = clean(candidate.image || candidate.thumbnail);
  const width = Math.round(Number(candidate.width) || 0);
  const height = Math.round(Number(candidate.height) || 0);
  const maxDimension = Math.max(width, height);
  const minDimension = Math.min(width, height);
  const ratio = minDimension > 0 ? width / height : 0;
  const text = candidateText(candidate);
  const tokens = importantTokens(product);
  const matchingTokens = tokens.filter((token) => text.includes(token));
  const ext = image.match(/\.(jpe?g|png|webp)(?:[?#].*)?$/i)?.[1];
  const reasons = [];

  if (!image || !/^https?:\/\//i.test(image)) reasons.push('missing_image_url');
  if (ext && !/^(jpe?g|png|webp)$/i.test(ext)) reasons.push('unsupported_extension');
  if (maxDimension < 1000 || minDimension < 420) reasons.push('image_too_small');
  if (ratio < 0.35 || ratio > 2.2) reasons.push('bad_product_aspect_ratio');
  if (BANNED_CANDIDATE_TERMS.some((term) => text.includes(term))) reasons.push('clutter_or_watermark_term');
  if (BANNED_MEDICAL_OR_EDITORIAL_TERMS.some((term) => text.includes(term))) reasons.push('medical_or_editorial_term');
  if (matchingTokens.length < 2 && !text.includes(clean(product.vendor).toLowerCase())) reasons.push('weak_product_match');

  return {
    ok: reasons.length === 0,
    reasons,
    score: maxDimension + matchingTokens.length * 500 + (image.toLowerCase().includes('.png') ? 300 : 0)
  };
}

async function withTimeout(task, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await task(controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchText(url, options = {}) {
  return withTimeout(async (signal) => {
    const response = await fetch(url, {
      signal,
      headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error(`Request failed ${response.status}: ${url}`);
    return response.text();
  }, options.timeoutMs);
}

async function fetchDuckDuckGoVqd(query) {
  const page = await fetchText(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images`);
  const match = page.match(/vqd=([\d-]+)&/);
  if (!match) throw new Error(`DuckDuckGo token missing for ${query}`);
  return match[1];
}

async function fetchDuckDuckGoCandidates(query) {
  const vqd = await fetchDuckDuckGoVqd(query);
  const url = `https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${vqd}&f=,,,&p=1`;
  const text = await fetchText(url, { headers: { Referer: 'https://duckduckgo.com/' } });
  const parsed = JSON.parse(text);
  return Array.isArray(parsed.results) ? parsed.results : [];
}

async function downloadCandidate(candidate, filePath) {
  return withTimeout(async (signal) => {
    const response = await fetch(candidate.image, { signal, headers: { 'User-Agent': USER_AGENT } });
    if (!response.ok) throw new Error(`Image request failed ${response.status}`);
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('image/')) throw new Error(`Not an image response: ${contentType}`);
    if (contentType.toLowerCase().includes('svg')) throw new Error('Vector illustration response rejected');
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 10_000) throw new Error('Image file too small');
    const cleanliness = await analyzeImageCleanliness(buffer);
    if (!cleanliness.ok) throw new Error(`Image is not a clean white-background packshot: ${cleanliness.reasons.join(', ')}`);
    await writeFile(filePath, buffer);
    return {
      byteLength: buffer.length,
      hash: crypto.createHash('sha256').update(buffer).digest('hex'),
      extension: extensionFor(contentType, candidate.image),
      width: cleanliness.width,
      height: cleanliness.height,
      cleanliness
    };
  });
}

async function collectCandidates(product, options = {}) {
  const seen = new Set();
  const accepted = [];
  const rejected = [];
  for (const query of buildProductImageQueries(product)) {
    let results = [];
    try {
      results = await fetchDuckDuckGoCandidates(query);
    } catch (error) {
      rejected.push({ query, reason: error.message });
      continue;
    }
    for (const candidate of results) {
      const image = clean(candidate.image || candidate.thumbnail);
      if (!image || seen.has(image)) continue;
      seen.add(image);
      const verdict = isLikelyCleanProductCandidate(candidate, product);
      if (verdict.ok) {
        accepted.push({ ...candidate, query, score: verdict.score });
      } else {
        rejected.push({ image, query, reasons: verdict.reasons });
      }
    }
    if (accepted.length >= (options.maxCandidates || 12)) break;
  }
  return {
    accepted: accepted.sort((a, b) => b.score - a.score),
    rejected
  };
}

export async function fetchRealProductImages(options = {}) {
  const sourcePath = options.sourcePath || SOURCE_PATH;
  const targetDir = options.targetDir || TARGET_DIR;
  const manifestPath = options.manifestPath || MANIFEST_PATH;
  const limit = Number(options.limit) || 0;
  const onlySlugs = new Set((options.onlySlugs || []).map(clean).filter(Boolean));
  const parsed = JSON.parse(await readFile(sourcePath, 'utf8'));
  const products = Array.isArray(parsed) ? parsed : parsed.products;
  const attribution = Array.isArray(parsed) ? undefined : parsed.attribution;
  const nextProducts = [];
  const manifest = {
    generatedAt: new Date().toISOString(),
    visibility: 'internal_only',
    products: []
  };

  await mkdir(targetDir, { recursive: true });
  await mkdir(path.dirname(manifestPath), { recursive: true });

  const selectedProducts = onlySlugs.size
    ? products.filter((product) => onlySlugs.has(product.slug) || onlySlugs.has(product.productId))
    : products.slice(0, limit || products.length);
  const selectedProductIds = new Set(selectedProducts.map((product) => product.productId));
  const retainedProducts = products.filter((product) => !selectedProductIds.has(product.productId));
  const globalUsedHashes = new Set(retainedProducts.flatMap((product) => (product.images || []).map((image) => clean(image.imageHash)).filter(Boolean)));
  for (const [productIndex, product] of selectedProducts.entries()) {
    console.log(`[${productIndex + 1}/${selectedProducts.length}] Searching ${product.slug}`);
    const candidateReport = await collectCandidates(product, options);
    const images = [];
    const usedHashes = new Set();
    for (const candidate of candidateReport.accepted) {
      if (images.length >= 2) break;
      const provisionalExtension = extensionFor('', candidate.image);
      const imageSlot = images.length === 0 ? 'front' : 'detail';
      const provisionalFileName = `${product.slug}-${imageSlot}.${provisionalExtension}`;
      const provisionalFilePath = path.join(targetDir, provisionalFileName);
      try {
        const downloaded = await downloadCandidate(candidate, provisionalFilePath);
        if (usedHashes.has(downloaded.hash) || globalUsedHashes.has(downloaded.hash)) {
          await rm(provisionalFilePath, { force: true });
          candidateReport.rejected.push({ image: candidate.image, reason: 'duplicate_image_hash' });
          continue;
        }
        usedHashes.add(downloaded.hash);
        globalUsedHashes.add(downloaded.hash);
        const finalFileName = `${product.slug}-${imageSlot}.${downloaded.extension}`;
        const finalFilePath = path.join(targetDir, finalFileName);
        if (finalFilePath !== provisionalFilePath) await rename(provisionalFilePath, finalFilePath);
        images.push({
          src: `/images/products/real/${finalFileName}`,
          alt: `${product.title} clean product packshot`,
          width: downloaded.width,
          height: downloaded.height,
          qualityScore: images.length === 0 ? 0.95 : 0.9,
          hasWatermark: false,
          sourceUrl: candidate.image,
          sourcePageUrl: candidate.url || candidate.image,
          sourceDomain: hostFor(candidate.url || candidate.image),
          licenseStatus: 'public_ecommerce_image',
          imageHash: downloaded.hash,
          imageRole: images.length === 0 ? 'packshot' : 'label_reference'
        });
      } catch (error) {
        candidateReport.rejected.push({ image: candidate.image, reason: error.message });
      }
    }

    if (images.length < 2) {
      throw new Error(`Only found ${images.length} clean real images for ${product.slug}`);
    }
    console.log(`  accepted ${images.length} clean images`);

    nextProducts.push({
      ...product,
      images,
      sourceUrl: images[0].sourcePageUrl,
      sourceDomain: images[0].sourceDomain,
      licenseStatus: 'public_ecommerce_image'
    });
    manifest.products.push({
      slug: product.slug,
      title: product.title,
      accepted: images.map((image) => ({
        src: image.src,
        sourceUrl: image.sourceUrl,
        sourcePageUrl: image.sourcePageUrl,
        sourceDomain: image.sourceDomain,
        width: image.width,
        height: image.height,
        imageHash: image.imageHash
      })),
      rejectedCount: candidateReport.rejected.length
    });
  }

  const replacements = new Map(nextProducts.map((product) => [product.productId, product]));
  const finalProducts = products.map((product) => replacements.get(product.productId) || product);
  await writeFile(sourcePath, `${JSON.stringify({ products: finalProducts, attribution }, null, 2)}\n`);
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : 0;
  const onlySlugs = onlyArg ? onlyArg.split('=')[1].split(',').map((slug) => slug.trim()).filter(Boolean) : [];
  fetchRealProductImages({ limit, onlySlugs, maxCandidates: onlySlugs.length ? 36 : undefined })
    .then(async (manifest) => {
      console.log(`Fetched clean real images for ${manifest.products.length} products.`);
      await runIngest({ includeGeneratedDemo: false });
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
