import { products, slugify } from './catalog.mjs';

export const CART_STORAGE_KEY = 'aurelia-labs-cart-v1';
export const WISHLIST_STORAGE_KEY = 'aurelia-labs-wishlist-v1';
export const RECENT_SEARCHES_STORAGE_KEY = 'aurelia-labs-recent-searches-v1';
export const PRIVACY_STORAGE_KEY = 'aurelia-labs-privacy-consent-v1';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const defaultFilterState = {
  category: '',
  skinType: '',
  concern: '',
  format: '',
  scent: '',
  priceMin: '',
  priceMax: '',
  fragranceFree: false,
  sort: 'featured'
};
const routineCategoryRank = new Map([
  ['Cleansers', 0],
  ['Serums', 1],
  ['Moisturizers', 2],
  ['Body Care', 3],
  ['Scalp Care', 4],
  ['Deodorant', 5]
]);

function clean(value) {
  return String(value || '').trim();
}

function numberOrEmpty(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : '';
}

function productOrdinal(product) {
  const match = String(product.id || product.productId || product.sku || '').match(/(\d+)$/);
  return match ? Number(match[1]) : 999;
}

function hasSlugValue(values = [], expected = '') {
  const slugs = values.map(slugify);
  return slugs.includes(expected) || slugs.includes('all-skin-types');
}

function filterScore(product, state = {}) {
  const expectedConcern = state.concern || '';
  return [
    state.category && slugify(product.category) === state.category ? 8 : 0,
    state.skinType && hasSlugValue(product.skinType, state.skinType) ? 6 : 0,
    expectedConcern && (hasSlugValue(product.concern, expectedConcern) || hasSlugValue(product.tags, expectedConcern)) ? 5 : 0,
    state.format && slugify(product.format) === state.format ? 3 : 0,
    state.scent && slugify(product.scent) === state.scent ? 3 : 0,
    state.fragranceFree && product.scent === 'Fragrance-free' ? 2 : 0
  ].reduce((sum, value) => sum + value, 0);
}

function publicDiscoveryProduct(product) {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    description: product.description,
    category: product.category,
    format: product.format,
    scent: product.scent,
    price: product.price,
    image: product.image,
    imagePosition: product.imagePosition,
    imageSize: product.imageSize,
    badges: product.badges,
    skinType: product.skinType,
    concern: product.concern
  };
}

export function parseFilterState(params = new URLSearchParams()) {
  return {
    category: params.get('category') || defaultFilterState.category,
    skinType: params.get('skinType') || defaultFilterState.skinType,
    concern: params.get('concern') || params.get('tag') || defaultFilterState.concern,
    format: params.get('format') || defaultFilterState.format,
    scent: params.get('scent') || defaultFilterState.scent,
    priceMin: numberOrEmpty(params.get('priceMin')),
    priceMax: numberOrEmpty(params.get('priceMax')),
    fragranceFree: params.get('fragranceFree') === 'true',
    sort: params.get('sort') || defaultFilterState.sort
  };
}

export function serializeFilterState(state) {
  const params = new URLSearchParams();
  for (const key of ['category', 'skinType', 'concern', 'format', 'scent', 'priceMin', 'priceMax', 'fragranceFree', 'sort']) {
    const value = state[key];
    if (key === 'sort' && (!value || value === defaultFilterState.sort)) continue;
    if (key === 'fragranceFree') {
      if (value) params.set(key, 'true');
      continue;
    }
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  return params;
}

export function filterProducts(state = {}) {
  const normalizedState = { ...defaultFilterState, ...state };
  let items = [...products];
  if (normalizedState.category) items = items.filter((product) => slugify(product.category) === normalizedState.category);
  if (normalizedState.skinType) items = items.filter((product) => hasSlugValue(product.skinType, normalizedState.skinType));
  if (normalizedState.concern) items = items.filter((product) => hasSlugValue(product.concern, normalizedState.concern) || hasSlugValue(product.tags, normalizedState.concern));
  if (normalizedState.format) items = items.filter((product) => slugify(product.format) === normalizedState.format);
  if (normalizedState.scent) items = items.filter((product) => slugify(product.scent) === normalizedState.scent);
  if (normalizedState.fragranceFree) items = items.filter((product) => product.scent === 'Fragrance-free');
  if (normalizedState.priceMin !== '') items = items.filter((product) => product.price >= normalizedState.priceMin);
  if (normalizedState.priceMax !== '') items = items.filter((product) => product.price <= normalizedState.priceMax);
  if (normalizedState.sort === 'best-match') {
    items.sort((a, b) => filterScore(b, normalizedState) - filterScore(a, normalizedState) || productOrdinal(a) - productOrdinal(b) || a.title.localeCompare(b.title));
  }
  if (normalizedState.sort === 'price-asc') items.sort((a, b) => a.price - b.price || a.title.localeCompare(b.title));
  if (normalizedState.sort === 'price-desc') items.sort((a, b) => b.price - a.price || a.title.localeCompare(b.title));
  if (normalizedState.sort === 'routine-order') {
    items.sort((a, b) => (routineCategoryRank.get(a.category) ?? 99) - (routineCategoryRank.get(b.category) ?? 99) || productOrdinal(a) - productOrdinal(b) || a.title.localeCompare(b.title));
  }
  return items;
}

export function searchProducts(query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return [];
  return products.filter((product) => [
    product.title,
    product.category,
    product.description,
    product.skinType.join(' '),
    product.concern.join(' '),
    product.format,
    product.scent,
    String(product.price),
    product.tags.join(' '),
    product.inci.join(' ')
  ].join(' ').toLowerCase().includes(needle));
}

export function getSearchFallbackProducts(query = '', catalog = products, limit = 4) {
  const needle = clean(query).toLowerCase();
  const queryTerms = needle.split(/\s+/).filter(Boolean);
  return [...catalog]
    .sort((a, b) => {
      const score = (product) => {
        const haystack = [
          product.title,
          product.category,
          product.description,
          product.skinType.join(' '),
          product.concern.join(' '),
          product.format,
          product.scent,
          product.tags.join(' ')
        ].join(' ').toLowerCase();
        return queryTerms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      };
      return score(b) - score(a) || productOrdinal(a) - productOrdinal(b) || a.title.localeCompare(b.title);
    })
    .slice(0, limit)
    .map(publicDiscoveryProduct);
}

export function normalizePrivacyConsent(input = {}, environment = {}) {
  const gpcSignal = Boolean(environment.globalPrivacyControl || input.gpcSignal);
  return {
    analytics: input.analytics !== false,
    marketing: gpcSignal ? false : Boolean(input.marketing),
    preferences: input.preferences !== false,
    saleOptOut: gpcSignal ? true : Boolean(input.saleOptOut),
    gpcSignal,
    savedAt: input.savedAt || new Date().toISOString()
  };
}

export function mergeCartLine(lines, nextLine) {
  const found = lines.find((line) => line.variantId === nextLine.variantId);
  if (!found) return [...lines, nextLine];
  return lines.map((line) => line.variantId === nextLine.variantId
    ? { ...line, quantity: Math.min(9, line.quantity + nextLine.quantity) }
    : line);
}

export function buildNewsletterPayload(value) {
  return {
    email: String(value || '').trim().toLowerCase(),
    consent: true,
    source: 'storefront_footer'
  };
}

export function validateNewsletterPayload(payload) {
  if (!EMAIL_PATTERN.test(payload.email)) return { ok: false, message: 'Enter a valid email address.' };
  if (!payload.consent) return { ok: false, message: 'Consent is required before subscription.' };
  return { ok: true, message: 'Signup preview accepted. Email service connects in the backend phase.' };
}
