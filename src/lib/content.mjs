import { categoryLandings, getProductBySlug, products } from './catalog.mjs';

export const guides = [
  guide({
    slug: 'cleanse-layer-moisturize',
    title: 'The cleanse, layer, moisturize routine',
    kind: 'routine',
    summary: 'A simple cosmetic routine map for choosing a cleanser, a focused serum layer, and a moisturizer with a compatible finish.',
    categorySlugs: ['cleansers', 'serums', 'moisturizers'],
    ingredientSlugs: ['glycerin', 'panthenol', 'hyaluronic-acid'],
    productSlugs: [
      'cerave-hydrating-cleanser-3337875597180',
      'laroche-posay-hyalu-b5-s-rum-3337875583626',
      'kiehl-s-ultra-facial-cream-3605970360757'
    ],
    sections: [
      section('Start with removal and comfort', 'Choose a cleanser format around the finish you want after rinsing: milk and cream formats tend to feel cushioned, while gels can feel lighter and fresher.'),
      section('Add one focused layer', 'A serum should have a clear cosmetic role in the routine, such as hydration feel, radiance look, or smoother-looking texture. Keep the layer easy to understand.'),
      section('Seal the routine', 'Use a moisturizer format that matches the rest of the routine. Gel creams can feel quick and light, while richer creams suit a softer cushion finish.'),
      section('Check the full label', 'Read the full INCI, directions, warnings, size, and vendor information on each product page before adding it to a routine.')
    ]
  }),
  guide({
    slug: 'fragrance-free-edit',
    title: 'How to shop the fragrance-free edit',
    kind: 'category',
    summary: 'A guide to reading scent fields, full INCI, and product-page notes when you want a low-scent or fragrance-free cosmetic routine.',
    categorySlugs: ['cleansers', 'serums', 'moisturizers', 'body-care'],
    ingredientSlugs: ['glycerin', 'panthenol', 'dimethicone'],
    productSlugs: [
      'cetaphil-gentle-skin-cleanser-8906005274106',
      'deliplus-s-rum-facial-reparador-micro-c-psulas-8402001010002',
      'aveeno-aveeno-daily-moisturising-body-lotion-fragrance-free-sensitive-skin-354ml-3574660200775'
    ],
    sections: [
      section('Read the scent field first', 'The catalog separates fragrance-free, light fragrance, and aromatic formats so scent preference can be part of the first shopping pass.'),
      section('Use INCI for detail', 'Product pages show the full label ingredient list so shoppers can review named fragrance materials when available.'),
      section('Pair across steps', 'A low-scent routine works best when cleanser, serum, moisturizer, and body steps are considered together instead of product by product.'),
      section('Check packaging cues', 'Packaging, scent, lot, and ingredient details should be reviewed before checkout when they matter to your routine.')
    ]
  }),
  guide({
    slug: 'hydration-feel-routine',
    title: 'Build for a hydrated skin feel',
    kind: 'routine',
    summary: 'How to choose cosmetic products with humectant-rich labels, soft texture cues, and comfortable moisturizer formats.',
    categorySlugs: ['cleansers', 'serums', 'moisturizers'],
    ingredientSlugs: ['glycerin', 'hyaluronic-acid', 'panthenol'],
    productSlugs: [
      'la-roche-posay-toleriane-hydrating-gentle-cleanser-3337875545778',
      'la-roche-posay-hyalu-b5-serum-3337875583657',
      'kiehl-s-ultra-facial-cream-3605970360757'
    ],
    sections: [
      section('Look for humectant signals', 'Humectants such as glycerin and hyaluronic acid are common cosmetic label signals for a hydrated-feel routine.'),
      section('Keep cleanser texture in mind', 'A cleanser that leaves skin feeling comfortable helps the rest of the routine sit better from a sensory point of view.'),
      section('Choose the finish', 'Water gels, lotions, and creams can all fit a hydrated-feel edit; the right choice depends on whether you want speed, cushion, or richer softness.'),
      section('Avoid stacking too much', 'A concise routine is easier to compare, easier to repurchase, and easier to explain in a customer account or saved routine flow.')
    ]
  }),
  guide({
    slug: 'body-care-texture-map',
    title: 'Body care by texture and finish',
    kind: 'category',
    summary: 'A body care shopping guide for comparing lotion, cream, oil, and wash formats by glide, residue, and softness cues.',
    categorySlugs: ['body-care', 'deodorant'],
    ingredientSlugs: ['shea-butter', 'glycerin', 'dimethicone'],
    productSlugs: [
      'aveeno-aveeno-daily-moisturising-body-lotion-fragrance-free-sensitive-skin-354ml-3574660200775',
      'nivea-nivea-irresistibly-smooth-body-lotion-moisturiser-shea-butter-400ml-4005808232529',
      'dove-advanced-care-original-59095842'
    ],
    sections: [
      section('Compare the format', 'Lotions usually feel faster, creams feel more cushioned, oils add slip, and wash products focus on the cleansing moment.'),
      section('Watch the finish words', 'Low-residue, quick-absorbing, soft, and smooth are shopper-facing texture cues that help body care feel easier to compare.'),
      section('Build a practical shelf', 'A body wash, daily lotion or cream, and deodorant format can create a simple body routine without overcomplicating the cart.'),
      section('Keep claims cosmetic', 'Body care copy should describe feel, finish, softness, freshness, and appearance rather than stronger outcome language.')
    ]
  }),
  guide({
    slug: 'scalp-care-fresh-finish',
    title: 'Scalp care with a fresh finish',
    kind: 'category',
    summary: 'How to compare scalp care products by format, residue, scent, and routine timing without drifting into stronger claims.',
    categorySlugs: ['scalp-care'],
    ingredientSlugs: ['glycerin', 'panthenol', 'niacinamide'],
    productSlugs: [
      'johnsons-johnsons-6223000659243',
      'deliplus-shampoo-natural-8480000443359',
      'natur-moi-shampooing-extra-doux-3286010022042'
    ],
    sections: [
      section('Start with format', 'Scalp care can appear as shampoo, serum, tonic, or leave-on formats. Each sits differently in the routine and changes the finish.'),
      section('Read residue cues', 'Lightweight, fresh, low-residue, and balanced-feel language helps shoppers compare scalp products without stronger promises.'),
      section('Place it in the routine', 'Some formats belong in the wash step, while others fit after cleansing or before styling. Directions should settle that question.'),
      section('Use support intake for issues', 'Product issue routes should capture SKU, lot code, photos when useful, and usage context for the support team.')
    ]
  }),
  guide({
    slug: 'how-to-read-inci',
    title: 'How to read an INCI-led product page',
    kind: 'ingredient',
    summary: 'A plain-language guide to using INCI lists, ingredient roles, warnings, and vendor fields while shopping the ORSC MAKEYON catalog.',
    categorySlugs: ['cleansers', 'serums', 'moisturizers', 'body-care'],
    ingredientSlugs: ['glycerin', 'niacinamide', 'panthenol', 'shea-butter'],
    productSlugs: [
      'cerave-hydrating-cleanser-3337875597180',
      'deliplus-s-rum-facial-reparador-micro-c-psulas-8402001010002',
      'nivea-nivea-soft-moisturizing-cream-4005900009135'
    ],
    sections: [
      section('Use INCI for identification', 'INCI names help align label language and product-page ingredient snapshots in one readable structure.'),
      section('Separate role from promise', 'Ingredient roles can explain texture, humectant feel, emollience, cleansing, or sensory purpose without overstating outcomes.'),
      section('Check warnings and directions', 'Warnings, directions, size, SKU, vendor, and batch notes belong next to the buy box because they affect purchase confidence.'),
      section('Keep the page close to the object', 'Images, label details, availability, and product notes should be checked together before purchase.')
    ]
  })
];

export const ingredientGlossary = [
  ingredient({
    slug: 'glycerin',
    name: 'Glycerin',
    inci: 'Glycerin',
    cosmeticRole: 'Humectant and comfort-feel signal',
    summary: 'A common humectant used across cleansers, serums, lotions, and creams for a soft hydrated feel.',
    skinFeel: ['cushioned', 'soft', 'comfortable'],
    guideSlugs: ['hydration-feel-routine', 'how-to-read-inci'],
    productSlugs: [
      'cerave-hydrating-cleanser-3337875597180',
      'cetaphil-gentle-skin-cleanser-8906005274106',
      'aveeno-aveeno-daily-moisturising-body-lotion-fragrance-free-sensitive-skin-354ml-3574660200775'
    ],
    editorialNote: 'Useful when comparing products for a hydrated feel, especially when paired with gentle texture and clear directions.'
  }),
  ingredient({
    slug: 'hyaluronic-acid',
    name: 'Hyaluronic Acid',
    inci: 'Sodium Hyaluronate / Hyaluronic Acid',
    cosmeticRole: 'Hydration-feel and lightweight cushion signal',
    summary: 'A familiar label signal for serum and moisturizer products that are positioned around fresh, hydrated-feel layering.',
    skinFeel: ['lightweight', 'plump-feel', 'fresh'],
    guideSlugs: ['cleanse-layer-moisturize', 'hydration-feel-routine'],
    productSlugs: [
      'laroche-posay-hyalu-b5-s-rum-3337875583626',
      'la-roche-posay-hyalu-b5-serum-3337875583657'
    ],
    editorialNote: 'Best read alongside the full formula base because finish depends on the surrounding gel, cream, or serum structure.'
  }),
  ingredient({
    slug: 'niacinamide',
    name: 'Niacinamide',
    inci: 'Niacinamide',
    cosmeticRole: 'Tone appearance and texture-look signal',
    summary: 'A widely used cosmetic ingredient in serums and moisturizers where the shopping focus is appearance, finish, and routine fit.',
    skinFeel: ['smooth-feel', 'balanced finish', 'light layer'],
    guideSlugs: ['how-to-read-inci', 'scalp-care-fresh-finish'],
    productSlugs: [
      'deliplus-s-rum-facial-reparador-micro-c-psulas-8402001010002',
      'cosmia-bio-serum-expert-duo-age-3596710524105'
    ],
    editorialNote: 'Keep copy focused on cosmetic appearance and sensory language, not stronger outcome claims.'
  }),
  ingredient({
    slug: 'panthenol',
    name: 'Panthenol',
    inci: 'Panthenol',
    cosmeticRole: 'Comfort-feel and conditioning signal',
    summary: 'A label signal often seen in gentle cleansers, moisturizers, and scalp care formats where comfort and conditioning language matters.',
    skinFeel: ['comfort', 'softness', 'conditioned feel'],
    guideSlugs: ['fragrance-free-edit', 'scalp-care-fresh-finish'],
    productSlugs: [
      'cetaphil-gentle-skin-cleanser-8906005274106',
      'la-roche-posay-hyalu-b5-serum-3337875583657'
    ],
    editorialNote: 'Useful for shoppers who compare formula feel, scent preference, and directions before choosing a product.'
  }),
  ingredient({
    slug: 'shea-butter',
    name: 'Shea Butter',
    inci: 'Butyrospermum Parkii Butter',
    cosmeticRole: 'Rich emollient and cushion signal',
    summary: 'A richer emollient cue for creams, body care, and soft-finish routines that need more cushion than a light gel.',
    skinFeel: ['rich', 'cushioned', 'soft finish'],
    guideSlugs: ['body-care-texture-map', 'how-to-read-inci'],
    productSlugs: [
      'nivea-nivea-soft-moisturizing-cream-4005900009135',
      'etos-cleansing-nourishing-milk-8710198346157'
    ],
    editorialNote: 'Especially helpful in texture-led comparisons where shoppers choose between lotion, cream, oil, and wash formats.'
  }),
  ingredient({
    slug: 'dimethicone',
    name: 'Dimethicone',
    inci: 'Dimethicone',
    cosmeticRole: 'Slip, smoothness, and finish signal',
    summary: 'A silicone texture ingredient often associated with glide, smooth skin feel, and a more polished finish.',
    skinFeel: ['smooth', 'slip', 'low friction'],
    guideSlugs: ['body-care-texture-map', 'fragrance-free-edit'],
    productSlugs: [
      'kiehl-s-ultra-facial-cream-3605970360757',
      'dove-restoring-ritual-body-lotion-8710908778230'
    ],
    editorialNote: 'Useful for comparing finish preferences, especially when a shopper wants a smoother feel without a heavy cream texture.'
  }),
  ingredient({
    slug: 'cetearyl-alcohol',
    name: 'Cetearyl Alcohol',
    inci: 'Cetearyl Alcohol',
    cosmeticRole: 'Cream structure and soft body signal',
    summary: 'A fatty alcohol used in many cream and lotion textures to support body, slip, and a more substantial feel.',
    skinFeel: ['creamy', 'soft', 'structured'],
    guideSlugs: ['fragrance-free-edit', 'body-care-texture-map'],
    productSlugs: [
      'cerave-hydrating-cleanser-3337875597180',
      'cetaphil-gentle-skin-cleanser-8906005274106'
    ],
    editorialNote: 'Helpful when comparing creaminess and texture in rinse-off and leave-on products.'
  }),
  ingredient({
    slug: 'cocamidopropyl-betaine',
    name: 'Cocamidopropyl Betaine',
    inci: 'Cocamidopropyl Betaine',
    cosmeticRole: 'Cleansing and foam-feel signal',
    summary: 'A cleansing ingredient common in gel and foam formats where shoppers compare lather, rinse feel, and freshness.',
    skinFeel: ['fresh', 'rinse clean', 'light foam'],
    guideSlugs: ['cleanse-layer-moisturize', 'how-to-read-inci'],
    productSlugs: [
      'cerave-hydrating-cream-to-foam-cleanser-3337875743563',
      'cosrx-low-ph-good-morning-gel-cleanser-8809416470511'
    ],
    editorialNote: 'Best evaluated with the full cleanser base, scent field, and directions rather than as a standalone choice.'
  })
];

function guide(input) {
  return input;
}

function ingredient(input) {
  return input;
}

function section(heading, body) {
  return { heading, body };
}

export function getGuideBySlug(slug) {
  return guides.find((guide) => guide.slug === slug);
}

export function getIngredientBySlug(slug) {
  return ingredientGlossary.find((ingredient) => ingredient.slug === slug);
}

export function guideCategoryLinks(guide) {
  return guide.categorySlugs.map((slug) => categoryLandings.find((category) => category.slug === slug)).filter(Boolean);
}

export function guideIngredientLinks(guide) {
  return guide.ingredientSlugs.map((slug) => getIngredientBySlug(slug)).filter(Boolean);
}

export function guideProductLinks(guide) {
  return guide.productSlugs.map((slug) => getProductBySlug(slug)).filter(Boolean);
}

export function ingredientGuideLinks(ingredient) {
  return ingredient.guideSlugs.map((slug) => getGuideBySlug(slug)).filter(Boolean);
}

export function ingredientProductLinks(ingredient) {
  return ingredient.productSlugs.map((slug) => getProductBySlug(slug)).filter(Boolean);
}

export function categoryGuides(categorySlug) {
  return guides.filter((guide) => guide.categorySlugs.includes(categorySlug));
}

export function ingredientProductsBySignal(ingredientSlug) {
  const ingredient = getIngredientBySlug(ingredientSlug);
  if (!ingredient) return [];
  const linked = ingredientProductLinks(ingredient);
  if (linked.length) return linked;
  const normalized = ingredient.inci.toLowerCase();
  return products.filter((product) => product.inci.some((item) => item.toLowerCase().includes(normalized))).slice(0, 6);
}
