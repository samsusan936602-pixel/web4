import { evaluateImageQuality } from './image-quality.mjs';
import { cleanCatalogRecord, cleanDescription } from './catalog-copy.mjs';

const REQUIRED_FIELDS = [
  'productId',
  'title',
  'description',
  'category',
  'subcategory',
  'collection',
  'format',
  'size',
  'sku',
  'usageDirections',
  'sourceUrl',
  'sourceDomain',
  'licenseStatus'
];

const DEFAULT_WARNINGS = ['For external use only.', 'Avoid direct contact with eyes.', 'Discontinue use if irritation occurs.'];

function clean(value) {
  return String(value || '').trim();
}

function storefrontText(value) {
  return clean(value).replace(/^Open Beauty Facts product\s+/i, '').replace(/^Open Beauty Facts product$/i, 'Unbranded');
}

function storefrontVendor(value) {
  const vendor = storefrontText(value);
  return vendor || 'Unbranded';
}

function list(value) {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);
  return clean(value) ? [clean(value)] : [];
}

function objectList(value) {
  return Array.isArray(value)
    ? value.filter((item) => item && typeof item === 'object').map((item) => ({ ...item }))
    : [];
}

function slugify(value) {
  return clean(value).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function identityToken(value) {
  return clean(value).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
}

function identityWords(value) {
  return clean(value).toLowerCase().replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(Boolean);
}

function uniqueSlug(base, usedSlugs) {
  const root = slugify(base) || 'product';
  let next = root;
  let index = 2;
  while (usedSlugs.has(next)) {
    next = `${root}-${index}`;
    index += 1;
  }
  usedSlugs.add(next);
  return next;
}

function missingRequiredFields(record) {
  return REQUIRED_FIELDS.filter((field) => !clean(record[field]));
}

function normalizeVariants(record) {
  const variants = Array.isArray(record.variants) && record.variants.length
    ? record.variants
    : [{
      variantId: `${clean(record.productId)}-default`,
      sku: clean(record.sku),
      optionName: 'Size',
      optionValue: clean(record.size) || 'Default',
      price: Number(record.price) || 0,
      compareAtPrice: Number(record.compareAtPrice) || 0,
      inventoryPolicy: 'demo_in_stock'
    }];

  return variants.map((variant) => {
    const optionName = clean(variant.optionName) || 'Size';
    const optionValue = clean(variant.optionValue) || clean(record.size) || 'Default';
    const variantId = clean(variant.variantId || `${record.productId}-${optionValue}`);
    return {
      id: variantId,
      variantId,
      sku: clean(variant.sku || record.sku),
      optionName,
      optionValue,
      price: Number(variant.price) || Number(record.price) || 0,
      compareAtPrice: Number(variant.compareAtPrice) || Number(record.compareAtPrice) || 0,
      inventoryPolicy: clean(variant.inventoryPolicy) || 'demo_in_stock',
      selectedOptions: { [optionName]: optionValue }
    };
  });
}

function normalizeClaims(record) {
  const claims = objectList(record.benefitClaims)
    .map((claim) => ({
      copy: clean(claim.copy),
      evidenceLevel: clean(claim.evidenceLevel) === 'supplier_documentation' ? 'manual_review' : clean(claim.evidenceLevel) || 'manual_review'
    }))
    .filter((claim) => claim.copy);
  return claims.length
    ? claims
    : [{ copy: 'Designed for a comfortable cosmetic routine.', evidenceLevel: 'manual_review' }];
}

function normalizeBatchTraceability(record) {
  const batch = record.batchTraceability && typeof record.batchTraceability === 'object' ? record.batchTraceability : {};
  return {
    lotCodeRequired: batch.lotCodeRequired !== false,
    pao: clean(batch.pao) || '12M',
    madeFor: storefrontVendor(batch.madeFor) || 'ORSC MAKEYON INC'
  };
}

const IMAGE_ROLES = new Set(['packshot', 'lifestyle', 'label_reference', 'texture']);
const IDENTITY_CHECK_LICENSES = new Set(['public_ecommerce_image']);
const GENERIC_IDENTITY_WORDS = new Set([
  'and',
  'the',
  'with',
  'for',
  'skin',
  'care',
  'product',
  'products',
  'original',
  'dry',
  'normal',
  'sensitive',
  'daily',
  'body',
  'face',
  'facial',
  'cream',
  'gel',
  'lotion',
  'serum',
  'cleanser',
  'moisturizer',
  'moisturiser',
  'shampoo',
  'deodorant',
  'spray',
  'stick',
  'roll',
  'ml',
  'oz',
  'fl'
]);

function normalizeImageRole(image = {}, index = 0) {
  const explicit = clean(image.imageRole);
  if (IMAGE_ROLES.has(explicit)) return explicit;
  const searchable = `${image.src || ''} ${image.alt || ''}`.toLowerCase();
  if (searchable.includes('label') || searchable.includes('detail') || searchable.includes('reference')) return 'label_reference';
  if (searchable.includes('texture') || searchable.includes('swatch')) return 'texture';
  return index === 0 ? 'packshot' : 'label_reference';
}

function publicFacingMedia(image = {}, fallbackRole = 'packshot') {
  return {
    src: image.src,
    alt: storefrontImageAlt(image.alt),
    width: image.width,
    height: image.height,
    imageRole: IMAGE_ROLES.has(image.imageRole) ? image.imageRole : fallbackRole,
    imagePosition: image.imagePosition || 'center',
    backgroundSize: image.backgroundSize || 'contain'
  };
}

function productRejection(id, reasons) {
  return { productId: clean(id) || 'unknown', reasons: [...new Set(reasons)] };
}

function storefrontDescription(record) {
  return cleanDescription(record);
}

function storefrontCollection(value) {
  const collection = clean(value);
  if (/open beauty facts/i.test(collection)) return 'ORSC MAKEYON Beauty Edit';
  if (!collection) return 'Clinical Beauty Edit';
  return collection.replace(/\s+Preview$/i, ' Edit');
}

function storefrontImageAlt(value) {
  return storefrontText(value).replace(/\s+/g, ' ');
}

function storefrontSpecs(value) {
  const specs = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(Object.entries(specs).map(([key, entry]) => [key, typeof entry === 'string' ? storefrontText(entry) : entry]));
}

function barcodeSignals(record) {
  return [
    record.sku,
    record.productId,
    record.specs?.barcode,
    ...(Array.isArray(record.variants) ? record.variants.map((variant) => variant.sku) : [])
  ]
    .map((value) => clean(value).replace(/\D/g, ''))
    .filter((value) => value.length >= 8);
}

function hasMatchingImageIdentity(record, image) {
  if (!IDENTITY_CHECK_LICENSES.has(clean(image.licenseStatus))) return true;

  const sourceIdentity = identityToken([
    image.sourceUrl,
    image.sourcePageUrl,
    image.sourceDomain,
    image.candidateStatus,
    image.reviewNote
  ].join(' '));
  const localAssetIdentity = identityToken(image.src);

  if (!sourceIdentity) return false;

  const vendor = identityToken(record.vendor);
  if (vendor.length >= 4 && sourceIdentity.includes(vendor)) return true;

  for (const barcode of barcodeSignals(record)) {
    if (sourceIdentity.includes(barcode) || localAssetIdentity.includes(barcode)) return true;
  }

  const titleWords = identityWords(record.title)
    .filter((word) => word.length >= 4 && !GENERIC_IDENTITY_WORDS.has(word));
  const matchingTitleWords = titleWords.filter((word) => sourceIdentity.includes(identityToken(word)));
  return matchingTitleWords.length >= 2;
}

export function normalizeSourceProducts(records = [], options = {}) {
  const now = clean(options.now) || new Date().toISOString();
  const products = [];
  const usedSlugs = new Set();
  const seenSkus = new Set();
  const seenImageHashes = new Set();
  const duplicateSkus = new Set();
  const duplicateImageHashes = new Set();
  const rejections = [];
  const missingFields = [];

  for (const rawRecord of Array.isArray(records) ? records : []) {
    const record = cleanCatalogRecord(rawRecord);
    const requiredMissing = missingRequiredFields(record);
    const reasons = requiredMissing.map((field) => `missing_${field}`);
    const productSku = clean(record.sku);

    if (requiredMissing.length) {
      missingFields.push({ productId: clean(record.productId) || 'unknown', fields: requiredMissing });
    }

    if (productSku && seenSkus.has(productSku)) {
      duplicateSkus.add(productSku);
      reasons.push('duplicate_sku');
    }

    const approvedImages = [];
    const imageFailures = [];
    for (const [imageIndex, image] of (Array.isArray(record.images) ? record.images : []).entries()) {
      const evaluated = evaluateImageQuality({
        ...image,
        sourceUrl: image.sourceUrl || record.sourceUrl,
        sourcePageUrl: image.sourcePageUrl || image.sourcePageURL || image.sourceUrl || record.sourceUrl,
        sourceDomain: image.sourceDomain || record.sourceDomain,
        licenseStatus: image.licenseStatus || record.licenseStatus,
        imageRole: normalizeImageRole(image, imageIndex)
      }, options.imageQuality);

      if (!evaluated.ok) {
        imageFailures.push(...evaluated.reasons);
        continue;
      }

      if (!hasMatchingImageIdentity(rawRecord, evaluated.normalized)) {
        imageFailures.push('image_identity_mismatch');
        continue;
      }

      if (evaluated.normalized.imageHash && seenImageHashes.has(evaluated.normalized.imageHash)) {
        duplicateImageHashes.add(evaluated.normalized.imageHash);
        reasons.push('duplicate_image_hash');
        continue;
      }

      approvedImages.push({
        ...evaluated.normalized,
        alt: storefrontImageAlt(evaluated.normalized.alt),
        imageRole: normalizeImageRole(evaluated.normalized, imageIndex),
        ingestedAt: now
      });
    }

    if (approvedImages.length < 2) reasons.push('too_few_approved_images');
    if (imageFailures.length) reasons.push(...imageFailures);

    const variants = normalizeVariants(record);
    const variantSkus = variants.map((variant) => variant.sku).filter(Boolean);
    for (const sku of variantSkus) {
      if (seenSkus.has(sku) && sku !== productSku) {
        duplicateSkus.add(sku);
        reasons.push('duplicate_sku');
      }
    }

    if (reasons.length) {
      rejections.push(productRejection(record.productId, reasons));
      continue;
    }

    seenSkus.add(productSku);
    for (const sku of variantSkus) seenSkus.add(sku);
    for (const image of approvedImages) seenImageHashes.add(image.imageHash);

    const slug = uniqueSlug(record.slug || record.title, usedSlugs);
    const firstVariant = variants[0];
    const firstImage = approvedImages[0];
    const primaryImage = approvedImages.find((image) => ['packshot', 'lifestyle'].includes(image.imageRole)) || firstImage;
    const labelImage = approvedImages.find((image) => image.imageRole === 'label_reference') || approvedImages.find((image) => image.src !== primaryImage.src) || primaryImage;
    const skinType = list(record.skinType);
    const concern = list(record.concern);
    const inci = list(record.inci);
    const ingredients = objectList(record.ingredients).map((ingredient) => ({
      name: clean(ingredient.name),
      inci: clean(ingredient.inci),
      purpose: clean(ingredient.purpose)
    })).filter((ingredient) => ingredient.name && ingredient.inci);
    const warnings = list(record.warnings).length ? list(record.warnings) : DEFAULT_WARNINGS;
    const allergens = list(record.allergens).length ? list(record.allergens) : ['Review full ingredient list before use.'];
    const benefitClaims = normalizeClaims(record);
    const specs = storefrontSpecs(record.specs);
    const tags = [
      ...skinType,
      ...concern,
      clean(record.format),
      clean(record.scent),
      clean(record.subcategory),
      storefrontCollection(record.collection)
    ].filter(Boolean);
    const badges = [record.format, record.scent, record.size].map(clean).filter(Boolean).slice(0, 3);

    products.push({
      id: clean(record.productId),
      productId: clean(record.productId),
      slug,
      title: storefrontText(record.title),
      vendor: storefrontVendor(record.vendor),
      description: storefrontDescription(record),
      category: clean(record.category),
      subcategory: clean(record.subcategory),
      collection: storefrontCollection(record.collection),
      skinType,
      concern,
      format: clean(record.format),
      scent: clean(record.scent) || 'Fragrance-free',
      size: clean(record.size),
      inci,
      ingredients,
      benefitClaims,
      usageDirections: clean(record.usageDirections),
      warnings,
      allergens,
      batchTraceability: normalizeBatchTraceability(record),
      sku: productSku,
      price: firstVariant.price,
      compareAtPrice: firstVariant.compareAtPrice,
      currency: clean(record.currency) || 'USD',
      variants,
      options: [{
        name: firstVariant.optionName,
        values: variants.map((variant) => variant.optionValue)
      }],
      images: approvedImages,
      primaryImage: publicFacingMedia(primaryImage, 'packshot'),
      labelImage: publicFacingMedia(labelImage, 'label_reference'),
      image: primaryImage.src,
      imagePosition: 'center',
      imageSize: 'contain',
      gallery: approvedImages.map((image) => ({
        src: image.src,
        alt: storefrontImageAlt(image.alt),
        width: image.width,
        height: image.height,
        imageRole: image.imageRole,
        qualityScore: image.qualityScore,
        imagePosition: 'center',
          backgroundSize: 'contain'
      })),
      specs,
      seoTitle: clean(record.seoTitle).replace(/^Open Beauty Facts product\s+/i, '') || `${storefrontText(record.title)} | ORSC MAKEYON`,
      seoDescription: storefrontDescription(record),
      badges,
      tags,
      audit: {
        sourceUrl: clean(record.sourceUrl),
        sourceDomain: clean(record.sourceDomain),
        licenseStatus: clean(record.licenseStatus),
        ingestedAt: now
      }
    });
  }

  return {
    products,
    report: {
      importedCount: products.length,
      rejectedCount: rejections.length,
      rejections,
      missingFields,
      duplicateSkus: [...duplicateSkus],
      duplicateImageHashes: [...duplicateImageHashes]
    }
  };
}
