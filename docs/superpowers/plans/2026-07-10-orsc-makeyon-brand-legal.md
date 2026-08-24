# ORSC MAKEYON Brand and Legal Information Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make ORSC MAKEYON the sole public storefront brand and expose only the approved corporate identity, address, entity, and support details.

**Architecture:** Keep public corporate facts in the existing `brand` object so footer, contact, policy, metadata, and JSON-LD read one source of truth. Add a focused company-information block to the Contact page, keep the footer compact, and update the generated public catalog plus its generating source/adapter so the old collection name does not return on the next ingest.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript/ES modules, Node test runner, systemd, Nginx

---

### Task 1: Lock the public company contract with tests

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`
- Modify: `scripts/tests/site.test.mjs`
- Modify: `scripts/tests/copy-safety.test.mjs`

- [ ] **Step 1: Add failing assertions for approved public fields**

Import `brand` and assert exact values for `name`, `legalName`, `entityId`, `entityType`, `jurisdiction`, `phoneNumber`, and the structured legal address fields. Read `src/app/contact/page.tsx` and `src/components/StorefrontClient.tsx` to assert that both render from `brand` rather than duplicating literal company data.

- [ ] **Step 2: Add privacy-exclusion assertions**

Scan `src`, `scripts/ingest/output/products.public.generated.mjs`, and the production build roots for the officer name, bank labels, source annotation pattern `20260708172752-`, and the Letterman Drive bank address. Assert that none occurs in public output.

- [ ] **Step 3: Verify the new tests fail for the missing structured fields and UI**

Run: `node --test scripts/tests/catalog.test.mjs scripts/tests/site.test.mjs scripts/tests/copy-safety.test.mjs`

Expected: FAIL because `entityType`, `jurisdiction`, structured address fields, and the Contact/footer company display are not implemented yet.

### Task 2: Implement the central company record and public presentation

**Files:**
- Modify: `src/lib/catalog.mjs`
- Modify: `src/app/contact/page.tsx`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `src/lib/site.mjs`

- [ ] **Step 1: Extend the `brand` object**

Add `entityType: 'Corporation'`, `jurisdiction: 'Colorado'`, and a structured `legalAddress` object containing `streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, and `addressCountry`. Keep `mailingAddress` as a derived display string for compatibility.

- [ ] **Step 2: Add the Contact page company-information block**

Render a semantic section headed `Company information` with Brand, Legal name, Entity ID, Entity type, Jurisdiction, Legal business address, and Customer care phone. Read all values from `brand`; do not display officer or banking information.

- [ ] **Step 3: Keep the footer compact**

Add `ORSC MAKEYON INC` and a clickable `tel:+18602135468` customer-care link next to the existing copyright. Do not add the full entity record or address to the footer.

- [ ] **Step 4: Extend Organization JSON-LD**

Add `telephone` and `address: { '@type': 'PostalAddress', ...brand.legalAddress }` to the existing Organization JSON-LD. Change the fallback site URL to `https://makelora.com` so canonical, sitemap, and structured URLs are production-safe without an environment variable.

- [ ] **Step 5: Style and verify focused tests**

Add responsive styles for the Contact company grid and footer legal identity, then run the Task 1 command.

Expected: PASS.

### Task 3: Remove the old public collection brand at its source

**Files:**
- Modify: `scripts/ingest/open-beauty-facts-source.mjs`
- Modify: `scripts/ingest/demo-beauty-source.mjs`
- Modify: `scripts/ingest/sources/open-beauty-facts-real.json`
- Modify: `scripts/ingest/output/products.generated.mjs`
- Modify: `scripts/ingest/output/products.public.generated.mjs`
- Modify: `scripts/tests/open-beauty-facts-source.test.mjs`
- Modify: `scripts/tests/ingest.test.mjs`

- [ ] **Step 1: Change source and adapter defaults**

Replace exact customer-visible `Aurelia Beauty Edit` values with `ORSC MAKEYON Beauty Edit` in the ingest source builders and fixture source data. Do not change storage keys or unrelated historical documentation.

- [ ] **Step 2: Update ingest assertions**

Change expected collection/tag values to `ORSC MAKEYON Beauty Edit` and add an assertion that generated public catalog text excludes `Aurelia`.

- [ ] **Step 3: Regenerate or mechanically update generated catalog artifacts**

Run the existing deterministic ingest command when it preserves the audited real-image catalog. If regeneration would replace audited data, perform an exact string replacement in both generated catalog modules and verify product count, SKUs, media paths, and hashes remain unchanged.

- [ ] **Step 4: Run ingest and catalog tests**

Run: `node --test scripts/tests/open-beauty-facts-source.test.mjs scripts/tests/ingest.test.mjs scripts/tests/catalog.test.mjs scripts/tests/copy-safety.test.mjs`

Expected: PASS with no `Aurelia` in public generated data.

### Task 4: Full verification and production deployment

**Files:**
- Modify on server: `/var/www/makelora`
- Verify on server: `/etc/systemd/system/makelora.service`
- Verify on server: `/etc/nginx/sites-available/makelora`

- [ ] **Step 1: Run the complete local gate**

Run: `npm run typecheck`, `npm test`, `npm run scan:build`, and `npm run build`.

Expected: all tests pass, the scan reports no banned/private data, and Next.js generates 177 routes without build errors.

- [ ] **Step 2: Search public sources and build output**

Run exact searches for `Aurelia`, `ORRIN SCOTT MACKEY`, `1 Letterman Drive`, `20260708172752-`, routing-account labels, and account-number labels. Expected: no customer-visible or build-output matches; legacy browser storage-key matches are allowed only for `aurelia-labs-*` keys.

- [ ] **Step 3: Upload the verified source set and rebuild on Linux**

Upload `src`, `public`, required ingest output, package manifests, Next config, and TypeScript config to `/var/www/makelora`; run `npm ci`, `NEXT_PUBLIC_SITE_URL=https://makelora.com npm run build`, then `npm prune --omit=dev` and restart `makelora`.

- [ ] **Step 4: Verify server-local routes**

Check `/`, `/contact`, `/policies/contact`, and one product route through Nginx. Expected: HTTP 200 and visible ORSC MAKEYON company information only on the intended surfaces.

- [ ] **Step 5: Complete the independent network handoff**

In the EC2 security group, allow inbound TCP 80 and 443 from `0.0.0.0/0`. In Cloudflare DNS, point proxied or DNS-only `@` and `www` records to the instance's stable Elastic IP. After DNS resolves publicly, issue the certificate with Certbot and verify HTTPS redirects and certificate renewal.
