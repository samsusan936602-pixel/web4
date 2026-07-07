# Static Launch Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert AURELIA LABS from a polished static commerce prototype into a launch-ready static independent beauty storefront with complete customer-facing account, checkout, support, consent, and policy experiences while keeping live payments/orders disabled.

**Architecture:** Keep Next 15 + React 19 static-first architecture and existing Shopify future contracts. Add a storefront readiness layer that separates consumer-facing static UX from internal/future backend language, then expand legal/policy content into structured, reusable data with tests that prevent demo wording, private supplier fields, banned cosmetic claims, and missing policy routes from reaching production pages.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Node test runner, Playwright, static generated catalog, Shopify future contract helpers.

## Global Constraints

- Keep this a static display storefront: no real payment collection, no real order creation, no real account authentication, no backend PII transmission.
- The frontend may include polished interactive login, register, recovery, account dashboard, checkout, return, privacy, and support flows, but must clearly distinguish locally simulated state from real commerce.
- Preserve 150 products, 6 categories, product media model, and Shopify future contract fields.
- Do not expose supplier/source/audit/review metadata in public catalog, page copy, JSON-LD, build output, or Shopify public mapping.
- Keep cosmetic claims within appearance, feel, cleansing, freshness, softness, comfort, routine, scent, and texture language.
- Do not introduce medical, OTC, SPF, acne, eczema, treatment, cure, heal, or disease claims.
- Consumer-facing pages must feel like an editorial premium beauty storefront, not a dev demo, dashboard, supplier portal, or legal scratchpad.
- This plan is not legal advice. Final policies should be reviewed by qualified counsel before any real sale, ad campaign, payment collection, or customer data collection.

## Current Assessment

**Already Present**
- `/account` supports login, register, recovery, local session, orders, returns, address book, wishlist, privacy request preview.
- `/checkout` supports contact, shipping address, delivery/review/payment-disabled steps, local order confirmation.
- `/policies` and `/policies/[slug]` generate policy pages from `src/lib/catalog.mjs`.
- Policy center includes shipping, returns, privacy, terms, accessibility, California privacy, do-not-sell/share, Prop 65, ingredient standards, image licenses, claims testing, product issue reporting, and contact.
- Privacy preference and adverse event/product issue forms exist in `src/components/PolicyActionClient.tsx`.
- Tests already cover account, checkout, privacy draft, return draft, adverse event draft, catalog leakage, product counts, and Shopify mapping.

**Not Yet Launch-Ready**
- Account and checkout pages are labeled as `Demo Account`, `Demo Checkout`, `demo account`, `demo order`, `preview`, `backend pending`, and `localStorage_only`, which reads unfinished to shoppers.
- Policy content is mostly requirement notes, not complete consumer-facing terms. It would not be sufficient for a real transaction and is thin even for a static showcase.
- No dedicated cookie policy, marketing consent terms, order tracking page, FAQ/help center, dedicated contact/support route, dedicated returns route, or newsletter consent disclosure page.
- Privacy controls do not detect browser Global Privacy Control automatically; they only expose a checkbox placeholder.
- Accessibility statement is aspirational and not tied to support SLA, WCAG target, known limitations, or remediation workflow.
- Shipping and returns pages lack final details shoppers expect: shipment geography, processing windows, carrier estimates, damaged package handling, cancellations, final sale/hygiene rules, return window, refund method, exchange rules, and support timing.
- Terms lack formal clauses: eligibility, acceptable use, product information disclaimer, account responsibility, intellectual property, pricing/availability, purchase disablement for static site, limitation of liability, governing law placeholder, dispute path, and policy change date.
- Privacy notice lacks a proper notice-at-collection table, retention categories, service provider sharing, cookie/analytics categories, rights workflow, verification process, appeal path, and contact method.
- Public `image-licenses` policy exposes an internal compliance concern. For consumers, it should become a neutral `Intellectual Property & Image Notice`; detailed attribution/source review should remain internal.
- Static forms do not consistently show “not transmitted” and “local only” in a polished way at the moment data is entered.
- There is no production-readiness gate that scans built HTML/JS for `demo`, `backend pending`, `sourcePageUrl`, supplier terms, or banned claim terms.

## Official Reference Boundaries

Use these official references during implementation and legal-copy review:

- FTC truth-in-advertising and substantiation guidance: https://www.ftc.gov/business-guidance/advertising-marketing
- FTC Mail, Internet, or Telephone Order Merchandise Rule: https://www.ftc.gov/legal-library/browse/rules/mail-internet-or-telephone-order-merchandise-rule
- FDA cosmetics labeling claims boundary: https://www.fda.gov/cosmetics/cosmetics-labeling/cosmetics-labeling-claims
- FDA summary of cosmetics labeling requirements: https://www.fda.gov/cosmetics/cosmetics-labeling-regulations/summary-cosmetics-labeling-requirements
- CPPA / CCPA FAQs and notice-at-collection concepts: https://cppa.ca.gov/faq.html
- WCAG 2.2 standard and quick reference: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/WCAG22/quickref/
- Shopify store policy display guidance: https://help.shopify.com/en/manual/checkout-settings/refund-privacy-tos
- Shopify Customer Account API direction for future real login: https://shopify.dev/docs/storefronts/headless/building-with-the-customer-account-api/getting-started
- Shopify privacy consent handoff concepts: https://shopify.dev/docs/storefronts/mobile/checkout-kit/privacy-compliance

---

### Task 1: Add Launch Readiness Copy Guardrails

**Files:**
- Modify: `scripts/tests/site.test.mjs`
- Modify: `scripts/tests/catalog.test.mjs`
- Create: `scripts/tests/launch-readiness.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: static source files under `src/app`, `src/components`, `src/lib`, generated public catalog.
- Produces: `npm run test:launch` command and guardrails that fail on unfinished public launch language.

- [ ] **Step 1: Write failing tests for public launch language**

Create `scripts/tests/launch-readiness.test.mjs`:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_SOURCE_DIRS = ['src/app', 'src/components', 'src/lib'];
const BLOCKED_PUBLIC_PHRASES = [
  /backend pending/i,
  /demo account/i,
  /demo checkout/i,
  /demo order/i,
  /demo session/i,
  /preview queued/i,
  /static preview content/i,
  /localStorage_only/i,
  /supplier/i,
  /sourcePageUrl/i,
  /sourceDomain/i,
  /candidateStatus/i,
  /reviewNote/i
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    if (!/\.(tsx|ts|mjs|js)$/.test(entry.name)) return [];
    return [full];
  });
}

test('public source avoids unfinished demo and private sourcing language', () => {
  const failures = [];
  for (const dir of PUBLIC_SOURCE_DIRS) {
    for (const file of walk(path.join(process.cwd(), dir))) {
      const text = fs.readFileSync(file, 'utf8');
      for (const pattern of BLOCKED_PUBLIC_PHRASES) {
        if (pattern.test(text)) failures.push(`${file}: ${pattern}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});
```

- [ ] **Step 2: Run the failing launch test**

Run: `node --test scripts/tests/launch-readiness.test.mjs`

Expected: FAIL because current public code still contains phrases such as `Demo Account`, `Demo Checkout`, `backend pending`, and `localStorage_only`.

- [ ] **Step 3: Add package script**

Modify `package.json` scripts:

```json
{
  "test:launch": "node --test scripts/tests/launch-readiness.test.mjs"
}
```

- [ ] **Step 4: Commit test scaffold**

Run:

```bash
git add package.json scripts/tests/launch-readiness.test.mjs
git commit -m "test: add launch readiness copy guardrails"
```

---

### Task 2: Productize Static Account Experience

**Files:**
- Modify: `src/app/account/page.tsx`
- Modify: `src/components/AccountClient.tsx`
- Modify: `src/lib/demo-storefront.mjs`
- Modify: `scripts/tests/demo-storefront.test.mjs`
- Modify: `scripts/e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: existing local account/session/order/wishlist storage helpers.
- Produces: polished static account, register, sign-in, recovery, orders, returns, address, wishlist, and privacy request flow with no unfinished demo wording.

- [ ] **Step 1: Write tests for account launch copy and local-only disclosure**

Add assertions to `scripts/tests/demo-storefront.test.mjs`:

```js
test('static account copy is launch-ready and discloses local-only behavior', () => {
  const session = buildDemoSession({ email: 'care@example.com', firstName: 'Ava', lastName: 'Lee', password: '12345678' });
  assert.equal(session.email, 'care@example.com');
  assert.equal(session.firstName, 'Ava');
  assert.equal(session.storageScope, 'browser_only');
});
```

- [ ] **Step 2: Run account-focused tests and confirm failure**

Run: `npm test -- scripts/tests/demo-storefront.test.mjs`

Expected: FAIL until `buildDemoSession` includes `storageScope: 'browser_only'` or equivalent safe field.

- [ ] **Step 3: Update account metadata**

In `src/app/account/page.tsx`, replace title and description:

```ts
title: 'Account',
description: 'Sign in, create an account, review saved products, addresses, orders, returns, and privacy requests for the static AURELIA LABS storefront.',
```

- [ ] **Step 4: Update account UI language**

In `src/components/AccountClient.tsx`:

- Replace `Customer account demo` with `Customer account`.
- Replace `Authentication is a frontend demo...` with `This static storefront keeps account activity in this browser. Live customer accounts will connect through secure customer authentication before real orders are enabled.`
- Replace `Create demo account` with `Create account`.
- Replace `Sign in demo` with `Sign in`.
- Replace `Demo account session saved locally.` with `Account saved in this browser.`
- Replace `Demo session cleared.` with `Signed out on this device.`
- Replace `Authenticated demo` with `Signed in`.
- Replace `Production should hand off to Shopify Customer Account API.` with `Live customer data will use secure customer authentication when commerce is enabled.`
- Replace return/address/privacy microcopy so it says `browser-only request` instead of `preview queued`.

- [ ] **Step 5: Keep a clear static-commerce disclosure near forms**

Add a small note below auth and account action forms:

```tsx
<p className="static-flow-note">No account is created on a server from this static storefront.</p>
```

- [ ] **Step 6: Update E2E selectors**

In `scripts/e2e/storefront.spec.ts`, update account expectations from `create demo account` to `create account` and from `demo account session saved locally` to `account saved in this browser`.

- [ ] **Step 7: Run verification**

Run:

```bash
npm test
npm run test:e2e
npm run test:launch
```

Expected: account tests pass; launch test may still fail for checkout/policies until later tasks.

- [ ] **Step 8: Commit account productization**

Run:

```bash
git add src/app/account/page.tsx src/components/AccountClient.tsx src/lib/demo-storefront.mjs scripts/tests/demo-storefront.test.mjs scripts/e2e/storefront.spec.ts
git commit -m "feat: productize static account experience"
```

---

### Task 3: Productize Static Checkout, Order Confirmation, and Tracking

**Files:**
- Modify: `src/app/checkout/page.tsx`
- Modify: `src/components/CheckoutClient.tsx`
- Create: `src/app/orders/page.tsx`
- Create: `src/components/OrderLookupClient.tsx`
- Modify: `src/lib/demo-storefront.mjs`
- Modify: `scripts/tests/demo-storefront.test.mjs`
- Modify: `scripts/e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: cart local storage, demo order builder, checkout validation.
- Produces: polished static checkout plus order lookup route that feels complete without collecting payment.

- [ ] **Step 1: Add failing tests for order lookup contract**

In `scripts/tests/demo-storefront.test.mjs` add:

```js
test('order lookup validates email and order number for browser-only order history', () => {
  assert.deepEqual(validateOrderLookupDraft({ orderNumber: '', email: 'bad' }).errors, {
    orderNumber: 'Order number is required.',
    email: 'Enter a valid email address.'
  });
  assert.equal(validateOrderLookupDraft({ orderNumber: 'AL-DEMO-2026-1001', email: 'customer@example.com' }).ok, true);
});
```

- [ ] **Step 2: Run checkout/order tests and confirm failure**

Run: `node --test scripts/tests/demo-storefront.test.mjs`

Expected: FAIL because `validateOrderLookupDraft` does not exist.

- [ ] **Step 3: Implement order lookup helper**

In `src/lib/demo-storefront.mjs`, export:

```js
export function validateOrderLookupDraft(payload = {}) {
  const errors = {};
  if (!String(payload.orderNumber || '').trim()) errors.orderNumber = 'Order number is required.';
  if (!EMAIL_PATTERN.test(String(payload.email || '').trim())) errors.email = 'Enter a valid email address.';
  return { ok: Object.keys(errors).length === 0, errors };
}
```

- [ ] **Step 4: Update checkout metadata and copy**

In `src/app/checkout/page.tsx`, use:

```ts
title: 'Checkout',
description: 'Review contact, shipping, delivery, and order details in the static AURELIA LABS checkout.',
```

In `src/components/CheckoutClient.tsx`:

- Replace `Secure checkout preview` with `Checkout`.
- Replace `Place demo order` with `Save order review`.
- Replace `No payment was collected and no real order was created...` with `No payment is collected from this static storefront. Your order review is saved in this browser only.`
- Keep payment disabled, but style it as a trust/availability state, not an unfinished backend state.
- Add links to `/orders`, `/policies/shipping`, `/policies/returns`, `/policies/privacy`, and `/policies/terms` in checkout footer/sidebar.

- [ ] **Step 5: Create order lookup page**

Create `src/app/orders/page.tsx`:

```tsx
import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import OrderLookupClient from '@/components/OrderLookupClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Order Lookup',
  description: 'Look up browser-saved order review details for the static AURELIA LABS storefront.',
  path: '/orders'
}) as Metadata;

export default function OrdersPage() {
  return <main className="commerce-page"><SubpageHeader /><OrderLookupClient /></main>;
}
```

- [ ] **Step 6: Create order lookup client**

Create `src/components/OrderLookupClient.tsx` using `DEMO_ORDER_STORAGE_KEY` and `validateOrderLookupDraft`. Show email/order inputs, validation errors, found order summary, and a clear note: `Static order lookup reads only browser-saved order reviews.`

- [ ] **Step 7: Update E2E checkout path**

Update assertions from `place demo order` to `save order review`, and add a step that opens `/orders`, enters the saved order number/email, and verifies the order appears.

- [ ] **Step 8: Run verification**

Run:

```bash
npm test
npm run typecheck
npm run test:e2e
```

- [ ] **Step 9: Commit checkout/order work**

Run:

```bash
git add src/app/checkout/page.tsx src/components/CheckoutClient.tsx src/app/orders/page.tsx src/components/OrderLookupClient.tsx src/lib/demo-storefront.mjs scripts/tests/demo-storefront.test.mjs scripts/e2e/storefront.spec.ts
git commit -m "feat: productize static checkout and order lookup"
```

---

### Task 4: Expand Policies Into Consumer-Facing Terms

**Files:**
- Modify: `src/lib/catalog.mjs`
- Modify: `src/app/policies/[slug]/page.tsx`
- Modify: `src/components/PolicyActionClient.tsx`
- Modify: `scripts/tests/catalog.test.mjs`
- Modify: `scripts/tests/launch-readiness.test.mjs`

**Interfaces:**
- Consumes: `policies` data array and generated policy pages.
- Produces: complete public policy set suitable for static display and legal review.

- [ ] **Step 1: Add required policy slug tests**

In `scripts/tests/catalog.test.mjs`, expand `requiredPolicySlugs` to include:

```js
const requiredPolicySlugs = [
  'shipping',
  'returns',
  'privacy',
  'terms',
  'accessibility',
  'california-privacy',
  'do-not-sell-share',
  'cookie-policy',
  'contact',
  'order-cancellations',
  'marketing-communications',
  'prop-65',
  'ingredient-standards',
  'claims-substantiation',
  'product-issue-reporting',
  'intellectual-property'
];
```

- [ ] **Step 2: Run catalog tests and confirm failure**

Run: `node --test scripts/tests/catalog.test.mjs`

Expected: FAIL for missing new slugs and renamed slugs.

- [ ] **Step 3: Rename internal-feeling policies**

In `src/lib/catalog.mjs`:

- Replace `image-licenses` with `intellectual-property`.
- Replace `claims-testing` with `claims-substantiation`.
- Replace `adverse-event-reporting` with `product-issue-reporting`.
- Update all homepage/footer links in `src/components/StorefrontClient.tsx` to the new slugs.

- [ ] **Step 4: Write full consumer policy sections**

Expand each policy from 2 sections to 5-8 sections. Minimum required content:

- `shipping`: where orders ship, processing window, delivery estimates, carrier delays, address accuracy, lost/damaged packages, taxes/duties if relevant, no-shipment static limitation.
- `returns`: return window, eligible condition, hygiene/final-sale rules, how to start, refunds, exchanges, damaged/incorrect items, non-returnable items.
- `privacy`: notice at collection, categories collected, purposes, service providers, retention, cookies/analytics, rights, contact, children.
- `terms`: site use, static checkout limitation, account responsibility, product info, pricing/availability, intellectual property, prohibited uses, limitation of liability, changes, governing law placeholder.
- `cookie-policy`: essential, analytics, marketing, preference storage, browser controls, GPC, consent update path.
- `accessibility`: WCAG 2.2 AA target, known limits, feedback method, response target, remediation process.
- `california-privacy`: categories, sources, purposes, sale/share statement, rights, sensitive data, verification, appeal, authorized agent.
- `do-not-sell-share`: opt-out action, GPC recognition, effect on analytics/ads, browser-only static limitation.
- `order-cancellations`: cancellation before fulfillment, address edits, fraud review, refund timing, static order review limitation.
- `marketing-communications`: newsletter consent, unsubscribe, frequency, no purchase required, privacy link.
- `product-issue-reporting`: product quality/safety intake, lot code, photos, response path, emergency disclaimer.
- `ingredient-standards`: INCI display, packaging as source of truth, fragrance/allergen notes, batch changes.
- `claims-substantiation`: cosmetic-scope language, no disease/drug claims, evidence review, shopper questions.
- `intellectual-property`: brand/product marks, product images, user submissions, takedown contact, no supplier-source disclosure.
- `contact`: support hours placeholder, email placeholder, topics, expected response window, mailing address placeholder if legal approves.

- [ ] **Step 5: Remove legal scratchpad UI from public policy pages**

In `src/app/policies/[slug]/page.tsx`:

- Replace `Policy snapshot` with `At a glance`.
- Replace `Static preview content. Final legal review is required before live sale.` with `Review the current storefront policy sections below.`
- Replace `Compliance note` with `Need help?`.
- Replace internal-team language with shopper-facing support language.

- [ ] **Step 6: Update policy action routing**

In `src/components/PolicyActionClient.tsx`:

- Route `product-issue-reporting` to the product issue form.
- Route `claims-substantiation` to no action panel or a question/contact panel.
- Route `intellectual-property` to contact/takedown intake.
- Route `cookie-policy`, `privacy`, `california-privacy`, `do-not-sell-share` to privacy preferences.

- [ ] **Step 7: Run policy and launch tests**

Run:

```bash
npm test
npm run test:launch
```

Expected: policy slug tests pass; launch test may still fail for remaining account/checkout wording until all tasks complete.

- [ ] **Step 8: Commit policy expansion**

Run:

```bash
git add src/lib/catalog.mjs src/app/policies/[slug]/page.tsx src/components/PolicyActionClient.tsx src/components/StorefrontClient.tsx scripts/tests/catalog.test.mjs scripts/tests/launch-readiness.test.mjs
git commit -m "feat: expand launch-ready storefront policies"
```

---

### Task 5: Add Cookie Consent and GPC Detection

**Files:**
- Modify: `src/lib/storefront-commerce.mjs`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/PolicyActionClient.tsx`
- Modify: `scripts/tests/storefront-commerce.test.mjs`
- Modify: `scripts/e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: existing `PRIVACY_STORAGE_KEY` and privacy preference UI.
- Produces: consent state that can detect `navigator.globalPrivacyControl`, defaults sale/share opt-out when GPC is active, and explains cookies in consumer language.

- [ ] **Step 1: Write failing tests for consent normalization**

In `scripts/tests/storefront-commerce.test.mjs` add:

```js
test('privacy consent honors global privacy control by default', () => {
  const consent = normalizePrivacyConsent({ analytics: true, marketing: true }, { globalPrivacyControl: true });
  assert.equal(consent.analytics, true);
  assert.equal(consent.marketing, false);
  assert.equal(consent.saleOptOut, true);
  assert.equal(consent.gpcSignal, true);
});
```

- [ ] **Step 2: Run test and confirm failure**

Run: `node --test scripts/tests/storefront-commerce.test.mjs`

Expected: FAIL because `normalizePrivacyConsent` does not exist.

- [ ] **Step 3: Implement consent normalization**

In `src/lib/storefront-commerce.mjs` export:

```js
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
```

- [ ] **Step 4: Apply GPC in privacy banner and policy center**

In `StorefrontClient.tsx` and `PolicyActionClient.tsx`, read:

```ts
const globalPrivacyControl = Boolean((navigator as any).globalPrivacyControl);
```

Use `normalizePrivacyConsent` before saving preferences.

- [ ] **Step 5: Improve consent UI copy**

Privacy banner should offer:

- Essential only
- Accept selected
- Accept all
- Manage choices
- Link to `/policies/cookie-policy` and `/policies/privacy`

- [ ] **Step 6: Run E2E privacy test**

Update `scripts/e2e/storefront.spec.ts` to check that privacy choices save and that the policy center reflects GPC checkbox behavior.

Run:

```bash
npm test
npm run test:e2e
```

- [ ] **Step 7: Commit consent work**

Run:

```bash
git add src/lib/storefront-commerce.mjs src/components/StorefrontClient.tsx src/components/PolicyActionClient.tsx scripts/tests/storefront-commerce.test.mjs scripts/e2e/storefront.spec.ts
git commit -m "feat: add cookie consent and GPC handling"
```

---

### Task 6: Add Help Center, Contact, Returns, and Support Routes

**Files:**
- Create: `src/app/help/page.tsx`
- Create: `src/app/contact/page.tsx`
- Create: `src/app/returns/page.tsx`
- Create: `src/components/SupportFormClient.tsx`
- Create: `src/components/ReturnRequestClient.tsx`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/SubpageHeader.tsx`
- Modify: `src/lib/demo-storefront.mjs`
- Modify: `scripts/tests/demo-storefront.test.mjs`
- Modify: `scripts/e2e/storefront.spec.ts`

**Interfaces:**
- Consumes: products, saved order, existing return/adverse/contact draft helpers.
- Produces: dedicated support routes, not only policy action panels.

- [ ] **Step 1: Add tests for support form validation**

In `scripts/tests/demo-storefront.test.mjs` add:

```js
test('support request requires topic email and message', () => {
  const result = validateSupportRequestDraft({ email: 'bad', topic: '', message: '' });
  assert.equal(result.ok, false);
  assert.equal(result.errors.email, 'Enter a valid email address.');
  assert.equal(result.errors.topic, 'Choose a support topic.');
  assert.equal(result.errors.message, 'Message is required.');
});
```

- [ ] **Step 2: Implement support validation helper**

In `src/lib/demo-storefront.mjs` export `validateSupportRequestDraft` and `buildSupportRequestDraft` with browser-only status and timestamp.

- [ ] **Step 3: Create `/help` page**

Include searchable FAQ sections for shipping, returns, ingredients, account, privacy, product issue reporting, and static checkout limitation.

- [ ] **Step 4: Create `/contact` page**

Use `SupportFormClient` with email, topic, order number optional, product optional, message, privacy acknowledgement, local success state.

- [ ] **Step 5: Create `/returns` page**

Use `ReturnRequestClient` with order number, email, product, reason, condition, photo placeholder note, local success state, link to returns policy.

- [ ] **Step 6: Update navigation/footer**

Add `Help`, `Contact`, `Returns`, and `Order lookup` links where shoppers expect them: header utility area, cart/checkout support area, policy footer.

- [ ] **Step 7: E2E support flow**

Add Playwright coverage for `/contact` and `/returns`: validation errors, successful local save, no horizontal overflow on desktop/mobile.

- [ ] **Step 8: Run verification and commit**

Run:

```bash
npm test
npm run typecheck
npm run test:e2e
```

Commit:

```bash
git add src/app/help/page.tsx src/app/contact/page.tsx src/app/returns/page.tsx src/components/SupportFormClient.tsx src/components/ReturnRequestClient.tsx src/components/StorefrontClient.tsx src/components/SubpageHeader.tsx src/lib/demo-storefront.mjs scripts/tests/demo-storefront.test.mjs scripts/e2e/storefront.spec.ts
git commit -m "feat: add static support and returns routes"
```

---

### Task 7: Add SEO, Schema, Sitemap, and Static Commerce Metadata Checks

**Files:**
- Modify: `src/lib/site.mjs`
- Modify: `src/app/sitemap.ts`
- Modify: `src/app/robots.ts`
- Modify: `src/app/products/[slug]/page.tsx`
- Modify: `src/app/categories/[slug]/page.tsx`
- Modify: `scripts/tests/site.test.mjs`
- Modify: `scripts/tests/catalog.test.mjs`

**Interfaces:**
- Consumes: products, categories, policies, guide/ingredient content.
- Produces: complete static metadata and structured data without claiming live sale where payment is disabled.

- [ ] **Step 1: Add sitemap coverage tests**

Add tests asserting sitemap includes `/`, all categories, all 150 products, account, checkout, orders, help, contact, returns, guides, ingredients, and all policies.

- [ ] **Step 2: Add JSON-LD safety tests**

Assert product structured data includes name, image, brand, SKU, offers if static price is shown, and excludes supplier/private fields and banned claim terms.

- [ ] **Step 3: Update metadata copy**

Remove `Demo`, `Preview`, and backend language from metadata. Use static storefront language where necessary.

- [ ] **Step 4: Run tests and commit**

Run:

```bash
npm test
npm run build
```

Commit:

```bash
git add src/lib/site.mjs src/app/sitemap.ts src/app/robots.ts src/app/products/[slug]/page.tsx src/app/categories/[slug]/page.tsx scripts/tests/site.test.mjs scripts/tests/catalog.test.mjs
git commit -m "feat: complete static storefront metadata"
```

---

### Task 8: Final Visual, Accessibility, and Leak Verification

**Files:**
- Modify: `scripts/e2e/storefront.spec.ts`
- Create: `scripts/e2e/launch-readiness.spec.ts`
- Create: `scripts/scan-build-output.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: full built site and Playwright browser.
- Produces: final launch readiness gate.

- [ ] **Step 1: Add build scan script**

Create `scripts/scan-build-output.mjs` that scans `.next`, generated public catalog, and source-facing static output for:

```js
const blocked = [
  'sourceUrl', 'sourcePageUrl', 'sourceDomain', 'licenseStatus', 'candidateStatus', 'reviewNote',
  'backend pending', 'demo account', 'demo checkout', 'demo order', 'supplier feed',
  'acne treatment', 'eczema treatment', 'spf', 'sunscreen', 'medical', 'cure', 'heal'
];
```

Allow internal plan/docs files only if the scanner is scoped to build output and public bundles.

- [ ] **Step 2: Add package script**

Add:

```json
{
  "scan:build": "node scripts/scan-build-output.mjs"
}
```

- [ ] **Step 3: Add Playwright launch-readiness coverage**

Cover desktop and mobile for:

- `/`
- `/categories/cleansers`
- one PDP
- cart drawer open
- `/checkout`
- `/account`
- `/orders`
- `/help`
- `/contact`
- `/returns`
- `/policies/privacy`
- `/policies/terms`
- `/policies/returns`

For each page assert:

- `document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1`
- all visible images have nonzero natural dimensions
- no obvious text boxes overlap using bounding-box checks
- primary CTA is visible and keyboard focusable
- no public page contains blocked copy phrases

- [ ] **Step 4: Run full final gate**

Run:

```bash
npm test
npm run test:launch
npm run typecheck
npm run build
npm run scan:build
npm run test:e2e
```

Expected: all pass.

- [ ] **Step 5: Save screenshots**

Save Playwright screenshots to:

```text
output/launch-readiness/YYYY-MM-DD-home-desktop.png
output/launch-readiness/YYYY-MM-DD-home-mobile.png
output/launch-readiness/YYYY-MM-DD-account-desktop.png
output/launch-readiness/YYYY-MM-DD-checkout-mobile.png
output/launch-readiness/YYYY-MM-DD-policy-privacy-desktop.png
```

- [ ] **Step 6: Commit final verification gate**

Run:

```bash
git add package.json scripts/scan-build-output.mjs scripts/e2e/launch-readiness.spec.ts scripts/e2e/storefront.spec.ts output/launch-readiness
git commit -m "test: add final static launch readiness gate"
```

## Self-Review Checklist

- [ ] All current demo/backend/private wording has a task that removes or gates it.
- [ ] Account, login, register, recovery, dashboard, wishlist, privacy request, orders, returns, checkout, order lookup, contact, support, and help center are covered.
- [ ] Policies are expanded into consumer-facing static storefront terms, while legal review remains required before real commerce.
- [ ] Privacy, cookie consent, CCPA/GPC, accessibility, shipping, returns, marketing, Prop 65, product issue reporting, and cosmetic claims are covered.
- [ ] Shopify future path remains intact through Customer Account API, Customer Privacy API, checkout handoff, and product metafields.
- [ ] Public catalog/build leakage checks remain in place.
- [ ] Full validation command set is specified.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-07-static-launch-readiness.md`.

Recommended execution mode in the new conversation: **Subagent-Driven**. Use a fresh subagent per task, review after each task, and run the task-specific verification before moving to the next task.
