const CATEGORY_CODES = {
  Cleansers: 'CLN',
  Serums: 'SRM',
  Moisturizers: 'MST',
  'Body Care': 'BDY',
  'Scalp Care': 'SCP',
  Deodorant: 'DEO'
};

const CATEGORY_DEFAULTS = {
  Cleansers: {
    subcategory: 'Face Cleanser',
    format: 'Cleanser',
    concerns: ['daily buildup', 'fresh feel'],
    usage: 'Use as directed on the product label as part of a cosmetic cleansing routine.',
    price: 28
  },
  Serums: {
    subcategory: 'Face Serum',
    format: 'Serum',
    concerns: ['hydration feel', 'radiance look'],
    usage: 'Apply according to the product label after cleansing and before moisturizer.',
    price: 42
  },
  Moisturizers: {
    subcategory: 'Face Moisturizer',
    format: 'Cream',
    concerns: ['dry feel', 'softness'],
    usage: 'Apply according to the product label as a cosmetic moisturizing step.',
    price: 38
  },
  'Body Care': {
    subcategory: 'Body Care',
    format: 'Lotion',
    concerns: ['softness', 'comfort'],
    usage: 'Apply or rinse according to the product label for body cosmetic care.',
    price: 32
  },
  'Scalp Care': {
    subcategory: 'Scalp Care',
    format: 'Scalp care',
    concerns: ['fresh feel', 'lightweight finish'],
    usage: 'Use according to the product label as part of a cosmetic scalp care routine.',
    price: 36
  },
  Deodorant: {
    subcategory: 'Deodorant',
    format: 'Deodorant',
    concerns: ['fresh feel', 'low residue'],
    usage: 'Apply according to the product label to clean, dry underarms.',
    price: 18
  }
};

const BANNED_PUBLIC_TERMS = [
  'cure',
  'treat',
  'treatment',
  'heal',
  'healing',
  'medical',
  'acne',
  'eczema',
  'blemish',
  'blackhead',
  'acne treatment',
  'eczema treatment',
  'spf',
  'sunscreen'
];

const PURPOSES = new Map([
  ['aqua', 'Solvent'],
  ['water', 'Solvent'],
  ['glycerin', 'Humectant'],
  ['panthenol', 'Skin-conditioning agent'],
  ['niacinamide', 'Skin-conditioning ingredient'],
  ['tocopherol', 'Antioxidant ingredient'],
  ['sodium hyaluronate', 'Humectant'],
  ['ceramide np', 'Skin-conditioning lipid'],
  ['cetearyl alcohol', 'Emollient'],
  ['citric acid', 'pH adjuster']
]);

function clean(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function slugify(value) {
  return clean(value).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function firstBrand(raw) {
  return clean(raw.brands).split(',').map(clean).filter(Boolean)[0] || 'Unbranded';
}

function productName(raw) {
  return clean(raw.product_name_en) || clean(raw.product_name);
}

function titleCaseIngredient(value) {
  return clean(value).toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function parseInci(raw) {
  const text = clean(raw.ingredients_text_en) || clean(raw.ingredients_text);
  return text
    .split(/[,;\n.]+/)
    .map((item) => clean(item).replace(/\s+/g, ' '))
    .filter((item) => item.length > 1)
    .slice(0, 24);
}

function ingredientCards(inci) {
  return inci.slice(0, 6).map((ingredient) => {
    const key = ingredient.toLowerCase();
    return {
      name: titleCaseIngredient(ingredient),
      inci: ingredient,
      purpose: PURPOSES.get(key) || 'Cosmetic ingredient'
    };
  }).slice(0, 4);
}

function hasBannedTerms(...values) {
  const copy = values.map(clean).join(' ').toLowerCase();
  return BANNED_PUBLIC_TERMS.some((term) => copy.includes(term));
}

function quantity(raw) {
  return clean(raw.quantity) || 'Retail size';
}

function barcodePath(code) {
  const cleanCode = clean(code);
  const match = cleanCode.match(/^(...)(...)(...)(.*)$/);
  return match ? `${match[1]}/${match[2]}/${match[3]}/${match[4]}` : cleanCode;
}

function inferScent(inci) {
  const joined = inci.join(' ').toLowerCase();
  if (!joined) return 'Not specified';
  if (/\b(parfum|fragrance|aroma)\b/.test(joined)) return 'Light fragrance';
  return 'Fragrance-free';
}

function inferFormat(category, title) {
  const defaults = CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS.Cleansers;
  const value = title.toLowerCase();
  if (value.includes('gel')) return 'Gel';
  if (value.includes('cream') || value.includes('creme')) return 'Cream';
  if (value.includes('lotion')) return 'Lotion';
  if (value.includes('serum')) return 'Serum';
  if (value.includes('oil')) return 'Oil';
  if (value.includes('stick')) return 'Stick';
  if (value.includes('wash')) return 'Wash';
  return defaults.format;
}

function priceFor(category, index = 0) {
  const base = CATEGORY_DEFAULTS[category]?.price || 30;
  return Math.min(60, base + (Number(index) % 5) * 3);
}

export function openBeautyFactsImageSource(raw) {
  const code = clean(raw.code || raw._id);
  const brand = firstBrand(raw);
  const title = [brand, productName(raw)].filter(Boolean).join(' ');
  const slug = slugify(`${title} ${code}`);
  const displayUrl = clean(raw.image_front_url || raw.image_url);
  const productUrl = clean(raw.url) || `https://world.openbeautyfacts.org/product/${code}`;
  return {
    displayUrl,
    originalUrl: `https://images.openbeautyfacts.org/images/products/${barcodePath(code)}/1.jpg`,
    productUrl,
    slug,
    publicFrontPath: `/images/products/open-beauty-facts/${slug}-front.jpg`,
    publicDetailPath: `/images/products/open-beauty-facts/${slug}-detail.jpg`
  };
}

export function normalizeOpenBeautyFactsProduct(raw, options = {}) {
  const category = clean(options.category);
  const defaults = CATEGORY_DEFAULTS[category];
  const code = clean(raw.code || raw._id);
  const name = productName(raw);
  const vendor = firstBrand(raw);
  const fullTitle = clean(`${vendor} ${name}`);
  const source = openBeautyFactsImageSource(raw);

  if (!defaults || !code || !name || !source.displayUrl || hasBannedTerms(fullTitle, raw.categories, raw.ingredients_text_en, raw.ingredients_text)) {
    return null;
  }

  const inci = parseInci(raw);
  if (inci.length < 4) return null;

  const imageDimensions = options.imageDimensions || {};
  const width = Math.max(400, Number(imageDimensions.width) || 1200);
  const height = Math.max(400, Number(imageDimensions.height) || 1200);
  const slug = source.slug;
  const format = inferFormat(category, fullTitle);
  const price = priceFor(category, options.index);

  return {
    productId: `OBF-${CATEGORY_CODES[category]}-${code}`,
    slug,
    title: fullTitle,
    vendor,
    description: `${fullTitle} is selected for the ${category.toLowerCase()} edit using public label data, routine fit, and skin-feel signals.`,
    category,
    subcategory: defaults.subcategory,
    collection: 'ORSC MAKEYON Beauty Edit',
    skinType: ['all skin types'],
    concern: defaults.concerns,
    format,
    scent: inferScent(inci),
    size: quantity(raw),
    inci,
    ingredients: ingredientCards(inci),
    benefitClaims: [
      { copy: 'Supports cosmetic routine planning with visible format, size, and ingredient label details.', evidenceLevel: 'manual_review' }
    ],
    usageDirections: defaults.usage,
    warnings: ['For external use only.', 'Follow the product label directions.', 'Discontinue use if irritation occurs.'],
    allergens: ['Review the full ingredient list before use if sensitivities are known.'],
    batchTraceability: {
      lotCodeRequired: true,
      pao: '12M',
      madeFor: vendor
    },
    sku: `OBF-${code}`,
    price,
    compareAtPrice: price + 8,
    variants: [
      {
        variantId: `OBF-${code}-1`,
        sku: `OBF-${code}`,
        optionName: 'Size',
        optionValue: quantity(raw),
        price,
        compareAtPrice: price + 8,
        inventoryPolicy: 'demo_in_stock'
      }
    ],
    images: [
      {
        src: source.publicFrontPath,
        alt: `${fullTitle} product package`,
        width,
        height,
        qualityScore: 0.88,
        hasWatermark: false,
        sourceUrl: source.productUrl,
        sourceDomain: 'world.openbeautyfacts.org',
        licenseStatus: 'open_beauty_facts_cc_by_sa',
        imageHash: `${code}-front-real`
      },
      {
        src: source.publicDetailPath,
        alt: `${fullTitle} product image detail`,
        width,
        height,
        qualityScore: 0.82,
        hasWatermark: false,
        sourceUrl: source.productUrl,
        sourceDomain: 'world.openbeautyfacts.org',
        licenseStatus: 'open_beauty_facts_cc_by_sa',
        imageHash: `${code}-detail-real`
      }
    ],
    specs: {
      realProductBrand: vendor,
      barcode: code,
      labelCompleteness: clean(raw.completeness) || 'not specified'
    },
    seoTitle: `${fullTitle} | ORSC MAKEYON`,
    seoDescription: `${fullTitle} with public label data, ingredient details, and real product imagery.`,
    sourceUrl: source.productUrl,
    sourceDomain: 'world.openbeautyfacts.org',
    licenseStatus: 'open_beauty_facts_cc_by_sa'
  };
}

export function buildOpenBeautyFactsRecords(products = [], options = {}) {
  return products
    .map((product, index) => normalizeOpenBeautyFactsProduct(product, { ...options, index }))
    .filter(Boolean);
}
