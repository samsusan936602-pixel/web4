import assert from 'node:assert/strict';
import test from 'node:test';
import { products } from '../../src/lib/catalog.mjs';
import {
  DEMO_SESSION_STORAGE_KEY,
  DEMO_ORDER_STORAGE_KEY,
  buildAdverseEventDraft,
  buildDemoOrder,
  buildDemoSession,
  buildPrivacyPreferenceDraft,
  buildReturnRequestDraft,
  buildRoutineSet,
  calculateCheckoutTotals,
  getCartRoutineSuggestion,
  getPairsWellWith,
  getRecommendedProducts,
  validateAdverseEventDraft,
  validateCheckoutContact,
  validateDemoAccountForm,
  validateOrderLookupDraft,
  validateReturnRequestDraft,
  validateSupportRequestDraft
} from '../../src/lib/demo-storefront.mjs';
import {
  SHOPIFY_FUTURE_ENDPOINTS,
  buildShopifyCustomerAccountContract,
  buildShopifyPrivacyContract,
  mapCartLineToShopifyLineInput,
  mapProductToShopifyFutureProduct
} from '../../src/lib/shopify-contracts.mjs';

test('checkout totals include shipping, tax estimate, discount, and grand total', () => {
  const totals = calculateCheckoutTotals([
    { quantity: 2, unitPrice: 28 },
    { quantity: 1, unitPrice: 38 }
  ], { promoCode: 'ORSC10', region: 'CA' });

  assert.equal(totals.subtotal, 94);
  assert.equal(totals.discount, 9);
  assert.equal(totals.shipping, 0);
  assert.equal(totals.tax, 7);
  assert.equal(totals.total, 92);
  assert.equal(totals.freeShippingQualified, true);
});

test('checkout totals preserve cent-based product prices', () => {
  const totals = calculateCheckoutTotals([
    { quantity: 1, unitPrice: 6.99 }
  ]);

  assert.equal(totals.subtotal, 6.99);
  assert.equal(totals.shipping, 8);
  assert.equal(totals.total, 14.99);
});

test('checkout contact validation rejects missing email and incomplete address', () => {
  const result = validateCheckoutContact({ email: 'bad', firstName: '', lastName: 'Lee', address1: '', city: 'LA', region: 'CA', postalCode: '90001' });

  assert.equal(result.ok, false);
  assert.deepEqual(result.errors.email, 'Enter a valid email address.');
  assert.deepEqual(result.errors.firstName, 'First name is required.');
  assert.deepEqual(result.errors.address1, 'Street address is required.');
});

test('order lookup validates email and order number for browser-only order history', () => {
  assert.deepEqual(validateOrderLookupDraft({ orderNumber: '', email: 'bad' }).errors, {
    orderNumber: 'Order number is required.',
    email: 'Enter a valid email address.'
  });
  assert.equal(validateOrderLookupDraft({ orderNumber: 'AL-DEMO-2026-1001', email: 'customer@example.com' }).ok, true);
});

test('browser session and order review use safe local-storage keys and no raw password persistence', () => {
  const session = buildDemoSession({ email: 'CUSTOMER@EXAMPLE.COM', firstName: 'Ari', lastName: 'Stone', password: 'secret' });
  const order = buildDemoOrder([{ title: 'Quiet Gel Cleanser', quantity: 1, unitPrice: 28 }], { email: 'customer@example.com' });

  assert.equal(DEMO_SESSION_STORAGE_KEY, 'aurelia-labs-demo-session-v1');
  assert.equal(DEMO_ORDER_STORAGE_KEY, 'aurelia-labs-demo-order-v1');
  assert.equal(session.email, 'customer@example.com');
  assert.equal(Object.hasOwn(session, 'password'), false);
  assert.match(order.orderNumber, /^AL-\d{4}-/);
  assert.equal(order.status, 'browser_order_review');
  assert.equal(order.lines[0].title, 'Quiet Gel Cleanser');
});

test('static account copy is launch-ready and discloses local-only behavior', () => {
  const session = buildDemoSession({ email: 'care@example.com', firstName: 'Ava', lastName: 'Lee', password: '12345678' });
  assert.equal(session.email, 'care@example.com');
  assert.equal(session.firstName, 'Ava');
  assert.equal(session.storageScope, 'browser_only');
});

test('account form validation supports login, register, and recovery modes', () => {
  assert.deepEqual(validateDemoAccountForm('login', { email: '', password: '' }).errors, {
    email: 'Enter a valid email address.',
    password: 'Password is required.'
  });
  assert.equal(validateDemoAccountForm('register', { email: 'new@example.com', firstName: 'New', lastName: 'Customer', password: '12345678' }).ok, true);
  assert.equal(validateDemoAccountForm('recovery', { email: 'customer@example.com' }).ok, true);
});

test('privacy and adverse event drafts expose compliance-friendly frontend payloads', () => {
  const privacy = buildPrivacyPreferenceDraft({ analytics: true, marketing: false, saleOptOut: true, gpcSignal: true });
  const report = buildAdverseEventDraft({ productSku: 'AUR-SRM-030', lotCode: 'LOT-2026-A', email: 'Care@Example.com', description: 'Customer reported discomfort after use.' });

  assert.equal(privacy.endpoint, '/api/privacy/consent');
  assert.equal(privacy.payload.doNotSellShare, true);
  assert.equal(privacy.payload.globalPrivacyControl, true);
  assert.equal(report.endpoint, '/api/support/adverse-event');
  assert.equal(report.payload.email, 'care@example.com');
  assert.equal(report.payload.descriptionRequired, true);
});

test('adverse event validation requires intake fields before local save', () => {
  const missing = validateAdverseEventDraft({ productSku: '', lotCode: '', dateUsed: '', email: 'bad', description: '', privacyNoticeAccepted: false });

  assert.equal(missing.ok, false);
  assert.equal(missing.errors.productSku, 'Product is required.');
  assert.equal(missing.errors.lotCode, 'Lot code is required.');
  assert.equal(missing.errors.dateUsed, 'Date used is required.');
  assert.equal(missing.errors.email, 'Enter a valid email address.');
  assert.equal(missing.errors.description, 'Description is required.');
  assert.equal(missing.errors.privacyNoticeAccepted, 'Privacy acknowledgement is required.');

  const valid = validateAdverseEventDraft({ productSku: 'AUR-SRM-030', lotCode: 'LOT-2026-A', dateUsed: '2026-07-06', email: 'care@example.com', description: 'Redness after first use.', privacyNoticeAccepted: true });
  assert.equal(valid.ok, true);
});

test('return request draft stays local and requires an order plus reason', () => {
  const invalid = validateReturnRequestDraft({ orderNumber: '', reason: '', email: 'bad' });
  const draft = buildReturnRequestDraft({ orderNumber: 'AL-DEMO-2026-1001', reason: 'Unopened item', email: 'Care@Example.com' });

  assert.equal(invalid.ok, false);
  assert.equal(invalid.errors.orderNumber, 'Order number is required.');
  assert.equal(invalid.errors.reason, 'Return reason is required.');
  assert.equal(invalid.errors.email, 'Enter a valid email address.');
  assert.equal(draft.status, 'browser_only');
  assert.equal(draft.payload.email, 'care@example.com');
  assert.equal(draft.payload.backendRequired, true);
});

test('support request requires topic email and message', () => {
  const result = validateSupportRequestDraft({ email: 'bad', topic: '', message: '' });
  assert.equal(result.ok, false);
  assert.equal(result.errors.email, 'Enter a valid email address.');
  assert.equal(result.errors.topic, 'Choose a support topic.');
  assert.equal(result.errors.message, 'Message is required.');
});

test('Shopify future contracts map products and cart lines without secrets', () => {
  const mappedProduct = mapProductToShopifyFutureProduct(products[0]);
  const line = mapCartLineToShopifyLineInput({ variantId: 'gid://shopify/ProductVariant/1', quantity: 2 });
  const serialized = JSON.stringify(mappedProduct);

  assert.equal(SHOPIFY_FUTURE_ENDPOINTS.storefrontApi, '/api/shopify/storefront');
  assert.equal(mappedProduct.handle, products[0].slug);
  assert.equal(mappedProduct.metafields.claimEvidenceLevel.length, products[0].benefitClaims.length);
  assert.equal(mappedProduct.metafields.media.primaryImage.src, products[0].primaryImage.src);
  assert.equal(mappedProduct.metafields.media.primaryImage.imageRole, products[0].primaryImage.imageRole);
  assert.equal(mappedProduct.metafields.media.labelImage.src, products[0].labelImage.src);
  assert.equal(mappedProduct.metafields.media.labelImage.imageRole, 'label_reference');
  for (const field of ['sourceUrl', 'sourcePageUrl', 'sourceDomain', 'licenseStatus', 'audit', 'candidateStatus', 'reviewNote']) {
    assert.equal(serialized.includes(field), false, `Shopify future mapping should not leak ${field}`);
  }
  assert.deepEqual(line, { merchandiseId: 'gid://shopify/ProductVariant/1', quantity: 2 });
  assert.equal(Object.keys(SHOPIFY_FUTURE_ENDPOINTS).includes('secret'), false);
});

test('Shopify customer account and privacy contracts describe safe future handoffs', () => {
  const account = buildShopifyCustomerAccountContract('orders');
  const privacy = buildShopifyPrivacyContract({ analytics: true, marketing: false, preferences: true, saleOptOut: true, gpcSignal: true });

  assert.equal(account.status, 'future_shopify_customer_account_api');
  assert.equal(account.authFlow, 'OAuth 2.0 authorization code with PKCE');
  assert.equal(account.customerScoped, true);
  assert.equal(account.payload.tokenStorage, 'server_only');
  assert.equal(privacy.payload.saleOfData, false);
  assert.equal(privacy.payload.globalPrivacyControl, true);
  assert.equal(privacy.loadingPattern, 'wait_for_customer_privacy_api_ready');
});

test('recommendations exclude the active product and stay deterministic', () => {
  const recommendations = getRecommendedProducts(products[0], products, 3);

  assert.equal(recommendations.length, 3);
  assert.equal(recommendations.some((product) => product.id === products[0].id), false);
  assert.equal(recommendations[0].category === products[0].category || recommendations[0].tags.some((tag) => products[0].tags.includes(tag)), true);
});

test('pairs well with excludes the active product and prefers complementary categories', () => {
  const active = products.find((product) => product.category === 'Cleansers');
  const pairs = getPairsWellWith(active, products, 4);

  assert.equal(pairs.length, 4);
  assert.equal(pairs.some((product) => product.id === active.id), false);
  assert.ok(pairs.some((product) => ['Serums', 'Moisturizers'].includes(product.category)));
  assert.deepEqual(pairs.map((product) => product.slug), getPairsWellWith(active, products, 4).map((product) => product.slug));
});

test('routine set returns cleanser serum moisturizer in deterministic order', () => {
  const active = products.find((product) => product.category === 'Cleansers');
  const routine = buildRoutineSet(active, products);

  assert.deepEqual(routine.map((product) => product.category), ['Cleansers', 'Serums', 'Moisturizers']);
  assert.equal(routine[0].slug, active.slug);
  assert.deepEqual(
    buildRoutineSet({ skinType: 'normal', concern: 'daily-buildup' }, products).map((product) => product.category),
    ['Cleansers', 'Serums', 'Moisturizers']
  );
});

test('cart routine suggestion returns the missing next core step', () => {
  const cleanser = products.find((product) => product.category === 'Cleansers');
  const serum = products.find((product) => product.category === 'Serums');
  const moisturizer = products.find((product) => product.category === 'Moisturizers');

  const serumSuggestion = getCartRoutineSuggestion([{ productId: cleanser.id }], products);
  const moisturizerSuggestion = getCartRoutineSuggestion([{ productId: cleanser.id }, { productId: serum.id }], products);
  const completeSuggestion = getCartRoutineSuggestion([{ productId: cleanser.id }, { productId: serum.id }, { productId: moisturizer.id }], products);

  assert.equal(serumSuggestion.step, 'Serum');
  assert.equal(serumSuggestion.product.category, 'Serums');
  assert.equal(moisturizerSuggestion.step, 'Moisturizer');
  assert.equal(moisturizerSuggestion.product.category, 'Moisturizers');
  assert.equal(completeSuggestion, null);
});
