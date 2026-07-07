# Jewelry Ingest Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a compliant local jewelry product ingest pipeline and use its generated catalog as the storefront product source.

**Architecture:** Keep React pages intact and move product expansion into `scripts/ingest`. Source feeds normalize into a generated catalog file with internal audit fields retained, while UI components continue to consume a compatible `products` array from `src/lib/catalog.mjs`.

**Tech Stack:** Next.js 15, React 19, Node.js test runner, ESM scripts, static public assets.

---

### Task 1: Ingest Behavior Tests

**Files:**
- Create: `scripts/tests/ingest.test.mjs`
- Create later: `scripts/ingest/normalize-product.mjs`
- Create later: `scripts/ingest/image-quality.mjs`

- [ ] **Step 1: Write failing tests**

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateImageQuality } from '../ingest/image-quality.mjs';
import { normalizeSourceProducts } from '../ingest/normalize-product.mjs';
```

Test that a valid authorized jewelry source product imports with a generated slug, jewelry fields, variants, specs, two approved images, and internal audit fields. Test that missing required fields and low quality images are rejected. Test duplicate SKU and duplicate image hash reporting.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- scripts/tests/ingest.test.mjs`

Expected: FAIL because ingest modules do not exist.

### Task 2: Ingest Modules

**Files:**
- Create: `scripts/ingest/image-quality.mjs`
- Create: `scripts/ingest/normalize-product.mjs`

- [ ] **Step 1: Implement image quality rules**

Implement `evaluateImageQuality(image)` returning `{ ok, reasons, normalized }`. Reject missing source audit fields, unapproved license status, watermark flags, dimensions below 1000px on both sides, and quality scores below 0.72.

- [ ] **Step 2: Implement product normalization**

Implement `normalizeSourceProducts(records, options)` returning `{ products, report }`. Require jewelry fields, generate unique slugs, detect duplicate SKUs and image hashes, require at least two approved images, preserve `sourceUrl`, `sourceDomain`, `licenseStatus`, and `ingestedAt`, and produce frontend-compatible fields.

- [ ] **Step 3: Run tests**

Run: `npm test -- scripts/tests/ingest.test.mjs`

Expected: PASS.

### Task 3: Demo Source And CLI

**Files:**
- Create: `scripts/ingest/sources/authorized-jewelry-demo.json`
- Create: `scripts/ingest/ingest-products.mjs`
- Create: `scripts/ingest/output/products.generated.mjs`
- Create: `public/images/products/generated/*.svg`

- [ ] **Step 1: Add authorized demo source**

Add a local JSON source with owned/generated image paths, jewelry fields, SKUs, variants, specs, and source audit metadata.

- [ ] **Step 2: Add ingest CLI**

Read JSON sources, normalize products, write `scripts/ingest/output/products.generated.mjs`, and write `scripts/ingest/output/ingest-report.json`.

- [ ] **Step 3: Run CLI**

Run: `node scripts/ingest/ingest-products.mjs`

Expected: generated catalog and report show imported products with no rejected products for the demo source.

### Task 4: Storefront Catalog Wiring

**Files:**
- Modify: `src/lib/catalog.mjs`
- Modify: `src/lib/storefront-commerce.mjs`
- Modify: `src/lib/demo-storefront.mjs`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/CategoryProductGridClient.tsx`
- Modify: `src/app/products/[slug]/page.tsx`
- Modify: `scripts/tests/catalog.test.mjs`

- [ ] **Step 1: Replace beauty seed catalog with generated jewelry catalog**

Import generated products, expose jewelry category landings, update brand copy, and keep helper APIs stable.

- [ ] **Step 2: Update UI labels and PDP sections**

Change formula/ingredient language to jewelry merchandising, expose SKU, variants, material, dimensions, specs, care, and compliance review. Do not render source URLs.

- [ ] **Step 3: Update catalog tests**

Assert jewelry categories, schema fields, PDP-safe audit behavior, and product image count.

### Task 5: Verification

**Files:**
- Existing test and build files only.

- [ ] **Step 1: Run required checks**

Run:
```bash
npm test
npm run typecheck
npm run build
npm audit --omit=dev
npm run test:e2e
```

Expected: all pass.
