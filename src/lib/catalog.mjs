import { publicGeneratedProducts } from '../../scripts/ingest/output/products.public.generated.mjs';

export const brand = {
  name: 'AURELIA LABS',
  legalName: 'Aurelia Labs, Inc.',
  tagline: 'Edited beauty essentials with transparent labels, soft textures, and fewer better steps.',
  market: 'United States'
};

export const ALLOWED_CATEGORIES = ['Cleansers', 'Serums', 'Moisturizers', 'Body Care', 'Scalp Care', 'Deodorant'];

export const bannedClaimTerms = [
  'cure',
  'treat',
  'treatment',
  'heal',
  'healing',
  'medical',
  'acne',
  'eczema',
  'acne treatment',
  'eczema treatment',
  'spf',
  'sunscreen'
];

export const categoryLandings = [
  { slug: 'cleansers', label: 'Cleansers', summary: 'Milks, gels, balms, and washes chosen for a comfortable rinse and soft after-feel.' },
  { slug: 'serums', label: 'Serums', summary: 'Focused cosmetic layers edited by texture, finish, and label clarity.' },
  { slug: 'moisturizers', label: 'Moisturizers', summary: 'Creams, gel creams, and lotions for cushion, softness, and daily comfort.' },
  { slug: 'body-care', label: 'Body Care', summary: 'Body wash, lotion, cream, and oil formats with polished skin feel.' },
  { slug: 'scalp-care', label: 'Scalp Care', summary: 'Lightweight wash and leave-on formats for a fresh-feeling routine.' },
  { slug: 'deodorant', label: 'Deodorant', summary: 'Clean-feel formats edited for glide, scent preference, and low residue.' }
];

export const products = publicGeneratedProducts;

export const policies = [
  policy('shipping', 'Shipping Policy', 'How clean beauty orders ship in the United States.', 'Fulfillment', ['US delivery', 'Tracking required'], [
    section('Processing', 'Orders are prepared after payment, address, tax, inventory, and fraud review services are connected. Static preview orders are not fulfilled.'),
    section('Delivery estimates', 'Delivery estimates must be shown before payment when checkout services are live.', ['Standard and expedited options should include carrier, price, and ETA.', 'Risk of loss transfers according to the final terms shown at checkout.'])
  ]),
  policy('returns', 'Returns & Exchanges', 'Return rules for unopened and gently reviewed demo beauty orders.', 'Support', ['Product integrity', 'Customer care review'], [
    section('Eligibility', 'Beauty returns should follow final sale terms, product integrity rules, and safety review requirements when live checkout is enabled.'),
    section('How to start', 'Customers will contact support with order number, product name, SKU, lot code when available, photos when requested, and reason for the request.')
  ]),
  policy('privacy', 'Privacy Policy', 'How customer data, analytics, email, and commerce records are handled.', 'Privacy', ['CCPA ready', 'Consent aware'], [
    section('Data categories', 'The live backend may process contact, order, device, consent, preference, and support information. The static storefront uses local demo storage only.'),
    section('Consent', 'Marketing, analytics, and preference consent must be stored with timestamp, region, and source when services are connected.')
  ]),
  policy('terms', 'Terms of Service', 'The legal terms for using this storefront.', 'Legal', ['US storefront', 'Backend pending'], [
    section('Storefront use', 'The site presents cosmetic products and demo commerce flows. Final purchase terms apply only after backend checkout is enabled.'),
    section('Product information', 'Ingredient, usage, warning, allergen, batch, SKU, and size information should be checked before use and may vary by batch or packaging update.')
  ]),
  policy('accessibility', 'Accessibility Statement', 'A commitment to accessible shopping experiences.', 'Accessibility', ['WCAG oriented', 'Keyboard support'], [
    section('Commitment', 'Aurelia Labs aims to provide perceivable, operable, understandable, and robust shopping experiences.'),
    section('Feedback', 'Customers can contact support if they encounter barriers and should include the page, device, browser, and assistive technology if comfortable.')
  ]),
  policy('california-privacy', 'California Privacy Notice', 'Additional California privacy disclosures.', 'Privacy', ['Notice at collection', 'Sensitive data caution'], [
    section('Notice at collection', 'California visitors should receive clear notice about categories of personal information, purposes, retention, and rights before collection.'),
    section('Rights', 'The backend must support access, correction, deletion, opt-out, and appeal workflows where required.')
  ]),
  policy('do-not-sell-share', 'Do Not Sell or Share My Personal Information', 'Opt-out path for sale, sharing, and targeted advertising signals.', 'Privacy', ['Opt-out required', 'GPC ready'], [
    section('Opt-out choices', 'The live site must provide a clear opt-out control and honor recognized browser signals where legally required.'),
    section('Scope', 'This static preview stores no sale or sharing preference on a server because no server account is connected.')
  ]),
  policy('prop-65', 'California Proposition 65 Notice', 'California warning policy for listed substances when applicable.', 'Compliance', ['California notice', 'Product review'], [
    section('Product review', 'Cosmetic formulas, packaging, and exposure context should be reviewed for listed substances before sale into California.'),
    section('Warnings', 'If a warning is required, it must be clear, product-specific, and placed before purchase.')
  ]),
  policy('ingredient-standards', 'Ingredient Standards', 'How INCI, ingredient purpose, fragrance notes, allergens, and batch details are presented.', 'Product Safety', ['INCI visible', 'Batch-aware'], [
    section('Ingredient display', 'Each PDP includes INCI, key ingredient purpose, usage directions, warnings, allergen notes, size, SKU, and batch traceability.'),
    section('Batch changes', 'Supplier records and product packaging remain the source of truth if ingredients change after static content is published.')
  ]),
  policy('image-licenses', 'Catalog Image Licenses', 'How product image attribution is handled.', 'Compliance', ['Attribution review', 'Private review fields'], [
    section('Image handling', 'Product imagery is reviewed before it enters the storefront. Internal review fields are not emitted in PDP copy or JSON-LD.'),
    section('Attribution handling', 'Before live commerce, approved product media and legal review should confirm attribution placement, share-alike obligations, and trademark use.')
  ]),
  policy('claims-testing', 'Claims & Substantiation', 'Cosmetic claim discipline and evidence standards.', 'Compliance', ['Cosmetic scope', 'Evidence levels'], [
    section('Claim scope', 'Public copy must stay within cosmetic appearance, feel, cleansing, freshness, softness, comfort, and routine language. It must not promise OTC, disease, or drug outcomes.'),
    section('Evidence levels', 'Each cosmetic claim is reviewed against product specification, commercial license, owned rationale, or manual review.')
  ]),
  policy('adverse-event-reporting', 'Product Issue Reporting', 'How product safety and quality reports are routed.', 'Product Safety', ['SKU intake', 'Lot code ready'], [
    section('Report intake', 'Customers should provide product name, SKU, lot code, order number, date used, photos if available, description, and contact information for follow-up.'),
    section('Backend requirement', 'Live reporting requires secure intake, retention, escalation, and privacy controls.')
  ]),
  policy('contact', 'Contact', 'How to reach customer care and compliance support.', 'Support', ['Support intake', 'Compliance routing'], [
    section('Customer care', 'Use the support form after backend services are connected. For this static preview, no message is transmitted.'),
    section('Required details', 'Include product name, SKU, lot code if available, order number if available, and the page where the issue occurred.')
  ])
];

function policy(slug, title, summary, category, meta, sections) {
  return { slug, title, summary, category, meta, sections };
}

function section(heading, body, items) {
  return { heading, body, items };
}

export function slugify(value) {
  return String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function categoryPath(categorySlug) {
  return `/categories/${categorySlug}`;
}

export function formatPrice(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export function getProductBySlug(slug) {
  return products.find((product) => product.slug === slug);
}

export function getCategoryBySlug(slug) {
  return categoryLandings.find((category) => category.slug === slug);
}

export function getProductsByCategory(label) {
  return products.filter((product) => product.category === label);
}

export function buildCartLine(product, variantId, quantity = 1) {
  const variant = product.variants.find((item) => item.id === variantId || item.variantId === variantId) || product.variants[0];
  return {
    productId: product.id,
    variantId: variant.id || variant.variantId,
    sku: variant.sku,
    title: product.title,
    quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
    unitPrice: variant.price,
    currency: 'USD',
    image: product.image,
    selectedOptions: variant.selectedOptions
  };
}

export function publicProductForStructuredData(product) {
  return {
    name: product.title,
    description: product.seoDescription || product.description,
    image: product.images.map((image) => image.src),
    sku: product.variants[0]?.sku || product.sku,
    brand: { '@type': 'Brand', name: product.vendor || brand.name },
    category: product.category,
    offers: product.variants.map((variant) => ({
      '@type': 'Offer',
      sku: variant.sku,
      price: variant.price,
      priceCurrency: product.currency,
      availability: variant.inventoryPolicy === 'demo_limited' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      name: `${product.title} ${Object.values(variant.selectedOptions).join(' ')}`
    }))
  };
}
