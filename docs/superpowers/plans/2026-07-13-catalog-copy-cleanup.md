# Catalog Copy Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace damaged, duplicated, non-English, and template-generated product copy with stable English storefront copy across the complete catalog.

**Architecture:** Add a focused copy-normalization module that repairs known encoding damage, canonicalizes brands and titles, and applies product-code corrections before public fields are generated. Keep factual product records stable, regenerate the public/private catalog artifacts deterministically, and enforce quality with full-catalog tests.

**Tech Stack:** Node.js ES modules, Next.js 15, React 19, Node test runner, JSON catalog fixtures

---

### Task 1: Establish full-catalog copy quality tests

**Files:**
- Create: `scripts/tests/catalog-copy-quality.test.mjs`
- Modify: `scripts/tests/real-product-images.test.mjs`

- [ ] **Step 1: Add a failing mojibake and language-quality scan**

Create a test that imports `publicGeneratedProducts`, flattens `title`, `vendor`, `description`, `seoTitle`, `seoDescription`, collection/tags, and every image `alt`, then rejects `茅|鈥|脿|莽|猫|卯|�`, `invicible`, the exact template `is selected for the .* edit using public label data`, and empty public fields.

- [ ] **Step 2: Add duplicate identity assertions**

Tokenize brand and title case-insensitively and fail when a title starts with a duplicated brand or adjacent duplicate word sequence such as `Vichy Vichy`, `Dove DOVE`, or `L'Oréal L'oreal`.

- [ ] **Step 3: Snapshot stable product identity**

Capture for every product `{ productId, sku, slug, price, imagePaths }` and assert the cleanup operation changes none of these values and keeps the catalog at its existing count.

- [ ] **Step 4: Run the focused test and verify failure**

Run: `node --test scripts/tests/catalog-copy-quality.test.mjs scripts/tests/real-product-images.test.mjs`

Expected: FAIL with current mojibake, duplicated brands, misspellings, and template descriptions.

### Task 2: Build reusable copy normalization

**Files:**
- Create: `scripts/ingest/catalog-copy.mjs`
- Create: `scripts/tests/catalog-copy.test.mjs`
- Modify: `scripts/ingest/normalize-product.mjs`

- [ ] **Step 1: Test encoding repair and canonical brands**

Add table tests mapping damaged input to canonical text, including `L'Or茅al` → `L'Oréal`, `D茅odorant` → `Deodorant`, `Min茅ral` → `Mineral`, and curly-apostrophe mojibake to a normal apostrophe. Test canonical spellings for `L'Oréal`, `Ushuaïa`, `Vichy`, `Dove`, and other brands present in the catalog.

- [ ] **Step 2: Implement `repairText` and `canonicalBrand`**

Create pure functions that normalize Unicode, repair an explicit known-sequence map, collapse whitespace, and return the official brand spelling without attempting probabilistic character conversion.

- [ ] **Step 3: Test title cleanup**

Add examples for duplicate brand removal, unit spacing, title capitalization, English product-type translation, and the screenshot products. Required expected titles include `Brut Original Deodorant Spray for Men, 200 ml`, `Ushuaïa 48H Antiperspirant`, `Vichy Mineral Roll-On Deodorant, Aluminum Salt-Free`, and `L'Oréal Men Expert Invincible Sport 96H Roll-On`.

- [ ] **Step 4: Implement stable-code corrections and generic cleanup**

Export `cleanProductIdentity(record)`. Apply a correction object keyed by product code/SKU before generic duplicate removal and casing rules. Generic rules may translate reliable product nouns but must leave unknown proper names intact after encoding repair.

- [ ] **Step 5: Test and implement factual English descriptions**

Export `buildEnglishDescription(record, cleanedIdentity)`. Build one or two sentences only from category, format, size, texture, scent, and verified label fields. Do not infer claims or ingredients. Fall back to `A <product type> from <brand>, presented with verified label details and product imagery.` when data is sparse.

- [ ] **Step 6: Wire normalization into public field generation**

Use cleaned identity before generating `title`, `vendor`, `description`, image alt text, `seoTitle`, and `seoDescription` in `normalize-product.mjs`.

- [ ] **Step 7: Run module tests**

Run: `node --test scripts/tests/catalog-copy.test.mjs`

Expected: PASS for encoding, brand, title, correction, and description cases.

### Task 3: Clean and regenerate the audited catalog

**Files:**
- Modify: `scripts/ingest/sources/open-beauty-facts-real.json`
- Modify: `scripts/ingest/output/products.generated.mjs`
- Modify: `scripts/ingest/output/products.public.generated.mjs`
- Modify: `scripts/ingest/output/ingest-report.json`

- [ ] **Step 1: Record pre-cleanup identity hashes**

Generate a temporary comparison report from the current public module containing product count and hashes of product IDs, SKUs, slugs, prices, variants, and image paths.

- [ ] **Step 2: Apply the copy normalizer to every source record**

Run a deterministic maintenance script or the ingest pipeline to update customer-visible identity and copy fields in the audited JSON source without changing source URLs, licenses, audit metadata, images, prices, variants, or product codes.

- [ ] **Step 3: Regenerate private and public modules**

Use `scripts/ingest/ingest-products.mjs` with the audited source and existing output directory. If the existing CLI cannot target this source without fetching or replacing media, add a local deterministic rewrite entry point that uses the same pure copy functions.

- [ ] **Step 4: Compare identity hashes**

Assert post-cleanup count and identity hashes exactly equal the pre-cleanup report. Delete the temporary report after comparison.

- [ ] **Step 5: Run all copy and ingest tests**

Run: `node --test scripts/tests/catalog-copy.test.mjs scripts/tests/catalog-copy-quality.test.mjs scripts/tests/ingest.test.mjs scripts/tests/catalog.test.mjs scripts/tests/real-product-images.test.mjs`

Expected: PASS with no damaged text or template descriptions in any public product field.

### Task 4: Verify storefront rendering and deploy

**Files:**
- Verify: `src/components/StorefrontClient.tsx`
- Verify: `src/components/CategoryProductGridClient.tsx`
- Verify: `src/components/ProductDetailClient.tsx`
- Modify on server: `/var/www/makelora`

- [ ] **Step 1: Run the complete local gate**

Run: `npm run typecheck`, `npm test`, `npm run build`, then `npm run scan:build`.

Expected: all tests pass, 177 routes build successfully, and the output scan passes.

- [ ] **Step 2: Visually inspect representative products**

Run the existing Playwright workflow and inspect home/category cards plus one PDP from Cleansers, Serums, Moisturizers, Body Care, Scalp Care, and Deodorant at desktop and mobile widths. Confirm titles do not collide with prices or action controls and descriptions remain readable within card truncation.

- [ ] **Step 3: Deploy changed source and catalog artifacts**

Upload `src`, required `scripts/ingest` source/output files, package manifests, and configuration to `/var/www/makelora`; run `npm ci`, `NEXT_PUBLIC_SITE_URL=https://makelora.com npm run build`, `npm prune --omit=dev`, and restart `makelora`.

- [ ] **Step 4: Verify live output**

Request representative category and product URLs over HTTPS with normal and crawler user agents. Confirm HTTP 200, corrected English copy, valid sitemap/metadata, and absence of mojibake or old template phrases.
