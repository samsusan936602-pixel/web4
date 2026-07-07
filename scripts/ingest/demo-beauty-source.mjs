const categories = [
  {
    category: 'Cleansers',
    subcategory: 'Gel Cleanser',
    prefix: 'CLN',
    formats: ['Gel', 'Cream', 'Milk', 'Balm'],
    names: ['Quiet Gel Cleanser', 'Cloud Milk Cleanser', 'Soft Reset Balm', 'Daily Veil Wash', 'Calm Foam Cleanser'],
    concerns: ['daily buildup', 'visible shine', 'comfort', 'softness'],
    sizes: ['150 ml', '60 ml', '200 ml'],
    basePrice: 28
  },
  {
    category: 'Serums',
    subcategory: 'Hydrating Serum',
    prefix: 'SRM',
    formats: ['Serum', 'Ampoule', 'Gel serum', 'Essence'],
    names: ['Glass Calm Serum', 'Barrier Bounce Serum', 'Dew Point Ampoule', 'Even Tone Veil', 'Soft Focus Serum'],
    concerns: ['hydration feel', 'radiance look', 'texture appearance', 'barrier feel'],
    sizes: ['30 ml', '15 ml', '50 ml'],
    basePrice: 42
  },
  {
    category: 'Moisturizers',
    subcategory: 'Face Cream',
    prefix: 'MST',
    formats: ['Cream', 'Gel cream', 'Lotion', 'Balm cream'],
    names: ['Cloud Cushion Cream', 'Barrier Silk Moisturizer', 'Waterlock Gel Cream', 'Calm Layer Cream', 'Night Soft Cream'],
    concerns: ['dry feel', 'comfort', 'softness', 'barrier feel'],
    sizes: ['50 ml', '30 ml', '75 ml'],
    basePrice: 38
  },
  {
    category: 'Body Care',
    subcategory: 'Body Lotion',
    prefix: 'BDY',
    formats: ['Lotion', 'Body cream', 'Body wash', 'Body oil'],
    names: ['Body Silk Lotion', 'After Shower Milk', 'Soft Body Wash', 'Quiet Body Cream', 'Veil Body Oil'],
    concerns: ['dry feel', 'softness', 'smooth appearance', 'comfort'],
    sizes: ['250 ml', '100 ml', '300 ml'],
    basePrice: 32
  },
  {
    category: 'Scalp Care',
    subcategory: 'Scalp Serum',
    prefix: 'SCP',
    formats: ['Scalp serum', 'Scalp mist', 'Pre-wash oil', 'Scalp rinse'],
    names: ['Scalp Balance Serum', 'Root Comfort Mist', 'Clean Part Rinse', 'Pre-Wash Scalp Oil', 'Fresh Start Scalp Gel'],
    concerns: ['fresh feel', 'comfort', 'balanced feel', 'lightweight finish'],
    sizes: ['50 ml', '100 ml', '30 ml'],
    basePrice: 36
  },
  {
    category: 'Deodorant',
    subcategory: 'Deodorant Stick',
    prefix: 'DEO',
    formats: ['Stick', 'Cream stick', 'Roll-on', 'Serum deodorant'],
    names: ['Clean Day Deodorant', 'Soft Mineral Deo', 'Quiet Scent Stick', 'Fresh Layer Roll-On', 'Daily Cream Deo'],
    concerns: ['fresh feel', 'comfort', 'low residue', 'soft glide'],
    sizes: ['65 g', '30 g', '75 ml'],
    basePrice: 18
  }
];

const collections = ['Barrier Basics', 'Clinical Calm', 'Daily Protocol', 'Body Laboratory', 'Fragrance-Free Edit'];
const skinTypes = [
  ['normal', 'combination'],
  ['dry', 'normal'],
  ['oily', 'combination'],
  ['sensitive', 'normal'],
  ['all skin types']
];
const scents = ['Fragrance-free', 'Soft herbal', 'Clean mineral', 'Low-scent', 'Unscented'];
const commonInci = ['Aqua/Water', 'Glycerin', 'Propanediol', 'Panthenol', 'Sodium Benzoate'];
const ingredientBank = [
  { name: 'Glycerin', inci: 'Glycerin', purpose: 'Humectant' },
  { name: 'Panthenol', inci: 'Panthenol', purpose: 'Skin-conditioning agent' },
  { name: 'Betaine', inci: 'Betaine', purpose: 'Comfort-supporting humectant' },
  { name: 'Squalane', inci: 'Squalane', purpose: 'Emollient' },
  { name: 'Niacinamide', inci: 'Niacinamide', purpose: 'Skin-conditioning ingredient' },
  { name: 'Coco-Glucoside', inci: 'Coco-Glucoside', purpose: 'Gentle cleansing agent' },
  { name: 'Zinc Ricinoleate', inci: 'Zinc Ricinoleate', purpose: 'Odor-control cosmetic ingredient' },
  { name: 'Rice Starch', inci: 'Oryza Sativa (Rice) Starch', purpose: 'Soft-touch powder' }
];
const safeClaims = [
  'Leaves skin feeling soft and comfortable.',
  'Helps skin look smoother with regular cosmetic use.',
  'Supports a hydrated feel without a heavy finish.',
  'Designed for a clean, fresh after-feel.',
  'Layers easily in a daily routine.'
];

function slugify(value) {
  return String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function pick(values, index) {
  return values[index % values.length];
}

function skuPart(value) {
  return slugify(value).replace(/-/g, '').slice(0, 3).toUpperCase();
}

function buildImages(slug, title, category, index) {
  const sourceUrl = `internal://aurelia-labs/generated-demo/${slug}`;
  return [
    {
      src: `/images/products/generated/${slug}-hero.svg`,
      alt: `${title} ${category.toLowerCase()} package on a clean clinical surface`,
      width: 1400,
      height: 1600,
      qualityScore: 0.92 + ((index % 5) * 0.01),
      hasWatermark: false,
      sourceUrl,
      sourceDomain: 'aurelia-labs.local',
      licenseStatus: 'owned_demo',
      imageHash: `${slug}-hero-v1`
    },
    {
      src: `/images/products/generated/${slug}-texture.svg`,
      alt: `${title} texture and formula detail`,
      width: 1200,
      height: 1200,
      qualityScore: 0.88 + ((index % 4) * 0.01),
      hasWatermark: false,
      sourceUrl,
      sourceDomain: 'aurelia-labs.local',
      licenseStatus: 'owned_demo',
      imageHash: `${slug}-texture-v1`
    }
  ];
}

function buildIngredients(config, index) {
  const selected = [
    pick(ingredientBank, index),
    pick(ingredientBank, index + 1),
    pick(ingredientBank, index + 2)
  ];
  if (config.category === 'Cleansers') selected[1] = ingredientBank.find((item) => item.name === 'Coco-Glucoside');
  if (config.category === 'Deodorant') selected[2] = ingredientBank.find((item) => item.name === 'Zinc Ricinoleate');
  return selected.filter(Boolean);
}

function buildRecord(config, index) {
  const productNumber = index + 1;
  const title = productNumber === 1 && config.prefix === 'CLN'
    ? 'Quiet Gel Cleanser'
    : `${pick(config.names, index)} ${String(productNumber).padStart(2, '0')}`;
  const slug = productNumber === 1 && config.prefix === 'CLN' ? 'quiet-gel-cleanser' : slugify(`${config.category}-${title}`);
  const size = pick(config.sizes, index);
  const format = productNumber === 1 && config.prefix === 'CLN' ? 'Gel' : pick(config.formats, index);
  const collection = pick(collections, index);
  const concern = [pick(config.concerns, index), pick(config.concerns, index + 1)];
  const ingredients = buildIngredients(config, index);
  const inci = [...new Set([...commonInci, ...ingredients.map((ingredient) => ingredient.inci)])];
  const skuRoot = `AUR-${config.prefix}-${skuPart(title)}-${String(productNumber).padStart(3, '0')}`;
  const basePrice = config.basePrice + (index % 7) * 3;
  const optionValues = [size, pick(config.sizes, index + 1)];

  return {
    productId: `BTY-${config.prefix}-${String(productNumber).padStart(3, '0')}`,
    slug,
    title,
    description: `${title} is a ${format.toLowerCase()} formula created for ${concern[0]} and a comfortable daily cosmetic routine.`,
    category: config.category,
    subcategory: config.subcategory,
    collection,
    skinType: pick(skinTypes, index),
    concern,
    format,
    scent: pick(scents, index),
    size,
    inci,
    ingredients,
    benefitClaims: [
      { copy: pick(safeClaims, index), evidenceLevel: 'owned_demo_rationale' },
      { copy: pick(safeClaims, index + 2), evidenceLevel: 'product_specification' }
    ],
    usageDirections: config.category === 'Cleansers'
      ? 'Massage onto damp skin, then rinse thoroughly.'
      : 'Apply to clean skin as part of your daily cosmetic routine.',
    warnings: ['For external use only.', 'Avoid direct contact with eyes.', 'Discontinue use if irritation occurs.'],
    allergens: [pick(scents, index) === 'Fragrance-free' || pick(scents, index) === 'Unscented' ? 'No added fragrance allergens in this demo formula.' : 'Contains demo fragrance notes; review ingredient list before use.'],
    batchTraceability: {
      lotCodeRequired: true,
      pao: pick(['6M', '12M', '18M'], index),
      madeFor: 'Aurelia Labs, Inc.'
    },
    sku: skuRoot,
    price: basePrice,
    compareAtPrice: basePrice + 8,
    variants: optionValues.map((optionValue, variantIndex) => ({
      variantId: `BTY-${config.prefix}-${String(productNumber).padStart(3, '0')}-${variantIndex + 1}`,
      sku: `${skuRoot}-${variantIndex + 1}`,
      optionName: 'Size',
      optionValue,
      price: basePrice + variantIndex * 6,
      compareAtPrice: basePrice + 8 + variantIndex * 6,
      inventoryPolicy: variantIndex === 1 ? 'demo_limited' : 'demo_in_stock'
    })),
    images: buildImages(slug, title, config.category, index),
    specs: {
      texture: format,
      packaging: pick(['Pump bottle', 'Airless tube', 'Glass jar', 'Refillable stick case'], index),
      cosmeticUse: config.category,
      demoOrigin: 'Generated owned demo content for local storefront testing'
    },
    seoTitle: `${title} | Aurelia Labs`,
    seoDescription: `${title} for ${concern.join(' and ')} in the ${collection} collection.`,
    sourceUrl: `internal://aurelia-labs/generated-demo/${slug}`,
    sourceDomain: 'aurelia-labs.local',
    licenseStatus: 'owned_demo'
  };
}

export function buildAuthorizedBeautyDemoRecords({ perCategory = 25 } = {}) {
  return categories.flatMap((config) => Array.from({ length: perCategory }, (_, index) => buildRecord(config, index)));
}
