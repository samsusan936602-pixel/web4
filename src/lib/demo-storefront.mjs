import { products } from './catalog.mjs';
import { COMMERCE_ENDPOINTS } from './commerce-contracts.mjs';

export const DEMO_SESSION_STORAGE_KEY = 'aurelia-labs-demo-session-v1';
export const DEMO_ORDER_STORAGE_KEY = 'aurelia-labs-demo-order-v1';
export const DEMO_ADDRESS_STORAGE_KEY = 'aurelia-labs-demo-addresses-v1';
export const DEMO_PRIVACY_REQUEST_STORAGE_KEY = 'aurelia-labs-demo-privacy-request-v1';
export const DEMO_ADVERSE_EVENT_STORAGE_KEY = 'aurelia-labs-demo-adverse-event-v1';
export const DEMO_RETURN_REQUEST_STORAGE_KEY = 'aurelia-labs-demo-return-request-v1';
export const SUPPORT_REQUEST_STORAGE_KEY = 'aurelia-labs-support-request-v1';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const freeShippingThreshold = 75;
export const CORE_ROUTINE_CATEGORIES = ['Cleansers', 'Serums', 'Moisturizers'];
const routineStepLabels = new Map([
  ['Cleansers', 'Cleanser'],
  ['Serums', 'Serum'],
  ['Moisturizers', 'Moisturizer']
]);

function clean(value) {
  return String(value || '').trim();
}

function normalizeEmail(value) {
  return clean(value).toLowerCase();
}

function dollars(value) {
  return Math.max(0, Math.round((Number(value) || 0) * 100) / 100);
}

function slug(value) {
  return String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function productOrdinal(product) {
  const match = String(product?.id || product?.productId || product?.sku || '').match(/(\d+)$/);
  return match ? Number(match[1]) : 999;
}

function preferenceSet(values = []) {
  return new Set([].concat(values || []).map(slug).filter(Boolean));
}

function matchesPreference(values, item) {
  return values.has(item) || values.has('all-skin-types');
}

function anchorPreferences(anchorOrPreferences = {}) {
  return {
    id: anchorOrPreferences.id,
    category: anchorOrPreferences.category,
    skinType: preferenceSet(anchorOrPreferences.skinType || anchorOrPreferences.skinTypes || anchorOrPreferences.skinTypeSlug || anchorOrPreferences.skinType),
    concern: preferenceSet(anchorOrPreferences.concern || anchorOrPreferences.concerns || anchorOrPreferences.concernSlug || anchorOrPreferences.concern)
  };
}

function scoreRoutineProduct(product, preferences, targetCategory) {
  const skinType = preferenceSet(product.skinType);
  const concern = preferenceSet(product.concern);
  const tags = preferenceSet(product.tags);
  let score = product.category === targetCategory ? 20 : 0;
  for (const item of preferences.skinType) if (matchesPreference(skinType, item) || tags.has(item)) score += 4;
  for (const item of preferences.concern) if (concern.has(item) || tags.has(item)) score += 5;
  return score;
}

export function calculateCheckoutTotals(lines = [], options = {}) {
  const subtotal = dollars(lines.reduce((sum, line) => sum + (Number(line.unitPrice) || 0) * (Number(line.quantity) || 0), 0));
  const promoCode = clean(options.promoCode).toUpperCase();
  const discount = promoCode === 'ORSC10' ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = discountedSubtotal >= freeShippingThreshold || discountedSubtotal === 0 ? 0 : 8;
  const taxableRegions = new Set(['CA', 'NY', 'TX', 'FL', 'WA']);
  const taxRate = taxableRegions.has(clean(options.region).toUpperCase()) ? 0.0825 : 0.06;
  const tax = discountedSubtotal === 0 ? 0 : Math.round(discountedSubtotal * taxRate);
  const total = discountedSubtotal + shipping + tax;

  return {
    subtotal,
    discount,
    shipping,
    tax,
    total,
    itemCount: lines.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0),
    freeShippingQualified: discountedSubtotal >= freeShippingThreshold,
    promoCode: promoCode || ''
  };
}

export function validateCheckoutContact(input = {}) {
  const errors = {};
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) errors.email = 'Enter a valid email address.';
  if (!clean(input.firstName)) errors.firstName = 'First name is required.';
  if (!clean(input.lastName)) errors.lastName = 'Last name is required.';
  if (!clean(input.address1)) errors.address1 = 'Street address is required.';
  if (!clean(input.city)) errors.city = 'City is required.';
  if (!clean(input.region)) errors.region = 'State is required.';
  if (!clean(input.postalCode)) errors.postalCode = 'ZIP code is required.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateOrderLookupDraft(payload = {}) {
  const errors = {};
  if (!clean(payload.orderNumber)) errors.orderNumber = 'Order number is required.';
  if (!EMAIL_PATTERN.test(normalizeEmail(payload.email))) errors.email = 'Enter a valid email address.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateDemoAccountForm(mode, input = {}) {
  const errors = {};
  const normalizedMode = ['login', 'register', 'recovery'].includes(mode) ? mode : 'login';
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) errors.email = 'Enter a valid email address.';
  if (normalizedMode === 'login' && !clean(input.password)) errors.password = 'Password is required.';
  if (normalizedMode === 'register') {
    if (!clean(input.firstName)) errors.firstName = 'First name is required.';
    if (!clean(input.lastName)) errors.lastName = 'Last name is required.';
    if (clean(input.password).length < 8) errors.password = 'Use at least 8 characters.';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildDemoSession(input = {}) {
  return {
    id: 'browser-customer',
    email: normalizeEmail(input.email),
    firstName: clean(input.firstName) || 'Customer',
    lastName: clean(input.lastName) || 'Customer',
    status: 'signed_in_browser',
    storageScope: 'browser_only',
    marketingOptIn: Boolean(input.marketingOptIn),
    createdAt: new Date().toISOString()
  };
}

export function buildDemoOrder(lines = [], contact = {}) {
  const safeLines = Array.isArray(lines) ? lines.map((line) => ({
    title: clean(line.title),
    quantity: Math.max(1, Math.floor(Number(line.quantity) || 1)),
    unitPrice: Number(line.unitPrice) || 0
  })) : [];
  const totals = calculateCheckoutTotals(safeLines, { region: contact.region, promoCode: contact.promoCode });
  return {
    id: `browser-order-${Date.now()}`,
    orderNumber: `AL-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    status: 'browser_order_review',
    email: normalizeEmail(contact.email),
    lines: safeLines,
    totals,
    createdAt: new Date().toISOString(),
    message: 'Order details prepared for secure payment authorization and fulfillment review.'
  };
}

export function buildPrivacyPreferenceDraft(input = {}) {
  return {
    endpoint: COMMERCE_ENDPOINTS.privacyConsent.path,
    method: COMMERCE_ENDPOINTS.privacyConsent.method,
    status: 'backend_required',
    payload: {
      analytics: Boolean(input.analytics),
      marketing: Boolean(input.marketing),
      preferences: input.preferences !== false,
      doNotSellShare: Boolean(input.saleOptOut),
      globalPrivacyControl: Boolean(input.gpcSignal),
      source: clean(input.source) || 'privacy_center',
      headlessStorefront: true
    }
  };
}

export function buildAdverseEventDraft(input = {}) {
  return {
    endpoint: COMMERCE_ENDPOINTS.adverseEvent.path,
    method: COMMERCE_ENDPOINTS.adverseEvent.method,
    status: 'backend_required',
    payload: {
      productSku: clean(input.productSku),
      productName: clean(input.productName),
      lotCode: clean(input.lotCode),
      dateUsed: clean(input.dateUsed),
      email: normalizeEmail(input.email),
      description: clean(input.description),
      descriptionRequired: true,
      privacyNoticeAccepted: Boolean(input.privacyNoticeAccepted)
    }
  };
}

export function validateAdverseEventDraft(input = {}) {
  const errors = {};
  if (!clean(input.productSku)) errors.productSku = 'Product is required.';
  if (!clean(input.lotCode)) errors.lotCode = 'Lot code is required.';
  if (!clean(input.dateUsed)) errors.dateUsed = 'Date used is required.';
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) errors.email = 'Enter a valid email address.';
  if (!clean(input.description)) errors.description = 'Description is required.';
  if (!input.privacyNoticeAccepted) errors.privacyNoticeAccepted = 'Privacy acknowledgement is required.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function validateReturnRequestDraft(input = {}) {
  const errors = {};
  if (!clean(input.orderNumber)) errors.orderNumber = 'Order number is required.';
  if (!clean(input.reason)) errors.reason = 'Return reason is required.';
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) errors.email = 'Enter a valid email address.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildReturnRequestDraft(input = {}) {
  return {
    status: 'browser_only',
    endpoint: '/api/account/returns',
    method: 'POST',
    payload: {
      orderNumber: clean(input.orderNumber),
      reason: clean(input.reason),
      email: normalizeEmail(input.email),
      notes: clean(input.notes),
      backendRequired: true,
      createdAt: new Date().toISOString()
    }
  };
}

export function validateSupportRequestDraft(input = {}) {
  const errors = {};
  if (!EMAIL_PATTERN.test(normalizeEmail(input.email))) errors.email = 'Enter a valid email address.';
  if (!clean(input.topic)) errors.topic = 'Choose a support topic.';
  if (!clean(input.message)) errors.message = 'Message is required.';
  if (input.privacyNoticeAccepted === false) errors.privacyNoticeAccepted = 'Privacy acknowledgement is required.';
  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildSupportRequestDraft(input = {}) {
  return {
    status: 'browser_only',
    endpoint: '/api/support/contact',
    method: 'POST',
    payload: {
      email: normalizeEmail(input.email),
      topic: clean(input.topic),
      orderNumber: clean(input.orderNumber),
      productSku: clean(input.productSku),
      message: clean(input.message),
      privacyNoticeAccepted: input.privacyNoticeAccepted !== false,
      createdAt: new Date().toISOString()
    }
  };
}

export function getRecommendedProducts(activeProduct, catalog = products, limit = 3) {
  const activeTags = new Set(activeProduct?.tags || []);
  const activeCategory = activeProduct?.category;
  return [...catalog]
    .filter((product) => product.id !== activeProduct?.id)
    .sort((a, b) => {
      const score = (product) => (product.category === activeCategory ? 3 : 0) + product.tags.filter((tag) => activeTags.has(tag)).length;
      return score(b) - score(a) || a.title.localeCompare(b.title);
    })
    .slice(0, limit);
}

export function getPairsWellWith(activeProduct, catalog = products, limit = 3) {
  const preferences = anchorPreferences(activeProduct);
  const activeCategory = activeProduct?.category;
  const complementary = activeCategory === 'Cleansers'
    ? new Set(['Serums', 'Moisturizers'])
    : activeCategory === 'Serums'
      ? new Set(['Cleansers', 'Moisturizers'])
      : activeCategory === 'Moisturizers'
        ? new Set(['Cleansers', 'Serums'])
        : new Set(CORE_ROUTINE_CATEGORIES);

  return [...catalog]
    .filter((product) => product.id !== activeProduct?.id)
    .sort((a, b) => {
      const score = (product) => (complementary.has(product.category) ? 12 : 0) + scoreRoutineProduct(product, preferences, product.category);
      return score(b) - score(a) || productOrdinal(a) - productOrdinal(b) || a.title.localeCompare(b.title);
    })
    .slice(0, limit);
}

export function buildRoutineSet(anchorOrPreferences = {}, catalog = products) {
  const preferences = anchorPreferences(anchorOrPreferences);
  const activeProduct = anchorOrPreferences?.id ? anchorOrPreferences : null;
  const chosen = [];

  for (const category of CORE_ROUTINE_CATEGORIES) {
    if (activeProduct?.category === category) {
      chosen.push(activeProduct);
      continue;
    }
    const candidate = [...catalog]
      .filter((product) => product.category === category && !chosen.some((item) => item.id === product.id))
      .sort((a, b) => scoreRoutineProduct(b, preferences, category) - scoreRoutineProduct(a, preferences, category) || productOrdinal(a) - productOrdinal(b) || a.title.localeCompare(b.title))[0];
    if (candidate) chosen.push(candidate);
  }

  return chosen;
}

export function getCartRoutineSuggestion(lines = [], catalog = products) {
  const productById = new Map(catalog.map((product) => [product.id, product]));
  const lineProducts = lines.map((line) => productById.get(line.productId)).filter(Boolean);
  const presentCategories = new Set(lineProducts.map((product) => product.category));
  const missingCategory = CORE_ROUTINE_CATEGORIES.find((category) => !presentCategories.has(category));
  if (!missingCategory) return null;

  const anchor = lineProducts[0] || catalog[0];
  const suggestion = buildRoutineSet(anchor, catalog).find((product) => product.category === missingCategory);
  if (!suggestion) return null;
  return {
    step: routineStepLabels.get(missingCategory) || missingCategory,
    product: suggestion,
    message: `Add a ${routineStepLabels.get(missingCategory).toLowerCase()} to complete the core routine.`
  };
}

export function getRecentlyViewedProducts(slugs = [], catalog = products, limit = 4) {
  const bySlug = new Map(catalog.map((product) => [product.slug, product]));
  return slugs.map((slug) => bySlug.get(slug)).filter(Boolean).slice(0, limit);
}
