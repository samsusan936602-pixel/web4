# Dove $6.99 Test Product Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Change the existing Dove Original Antiperspirant Stick for Women, 50 ml to USD 6.99 and verify its live guest checkout path without submitting payment.

**Architecture:** Treat `scripts/ingest/sources/open-beauty-facts-real.json` as the authoritative catalog source, regenerate the public and internal catalog modules with the existing ingest script, and let the existing server-side Stripe route consume the regenerated variant price. Deploy the catalog artifacts to the existing EC2 application and verify the public product and checkout pages with Playwright.

**Tech Stack:** Node.js, Next.js 15, Node test runner, Stripe Embedded Checkout, Playwright CLI, systemd/EC2.

---

### Task 1: Lock the test-product price contract

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`

- [ ] **Step 1: Add the failing catalog assertion**

Add this test after the catalog category test:

```js
test('Dove 50 ml test product is priced at USD 6.99', () => {
  const product = products.find((item) => item.variants.some((variant) => variant.sku === 'OBF-80466468'));
  assert.ok(product, 'Dove test product should remain in the public catalog');
  assert.equal(product.currency, 'USD');
  assert.equal(product.price, 6.99);
  assert.equal(product.variants.length, 1);
  assert.equal(product.variants[0].price, 6.99);
  assert.equal(product.compareAtPrice, 18);
  assert.equal(product.variants[0].compareAtPrice, 18);
});
```

- [ ] **Step 2: Run the focused test and confirm it fails**

Run:

```powershell
node --test scripts/tests/catalog.test.mjs
```

Expected: FAIL because the current product and variant price are `18`.

### Task 2: Update the authoritative product and regenerate catalog data

**Files:**
- Modify: `scripts/ingest/sources/open-beauty-facts-real.json`
- Modify: `scripts/ingest/output/products.generated.mjs`
- Modify: `scripts/ingest/output/products.public.generated.mjs`
- Modify: `scripts/ingest/output/ingest-report.json`
- Modify: `scripts/ingest/output/supplier-image-candidates.generated.json`

- [ ] **Step 1: Change only SKU OBF-80466468 in the source record**

For the record whose `sku` is `OBF-80466468`, set both the product `price` and its only variant `price` to `6.99`, and set both compare-at prices to `18`:

```json
"sku": "OBF-80466468",
"price": 6.99,
"compareAtPrice": 18,
"variants": [
  {
    "variantId": "OBF-80466468-1",
    "sku": "OBF-80466468",
    "optionName": "Size",
    "optionValue": "50 ml",
    "price": 6.99,
    "compareAtPrice": 18,
    "inventoryPolicy": "demo_in_stock"
  }
]
```

- [ ] **Step 2: Regenerate the catalog modules**

Run:

```powershell
node scripts/ingest/ingest-products.mjs
```

Expected: the command imports the existing catalog and rewrites the generated files. If it reports rejected products, inspect the report before proceeding.

- [ ] **Step 3: Verify the generated public record**

Run:

```powershell
node --input-type=module -e "import {products} from './src/lib/catalog.mjs'; const p=products.find(x=>x.variants.some(v=>v.sku==='OBF-80466468')); console.log({title:p.title,price:p.price,compareAtPrice:p.compareAtPrice,variant:p.variants[0]}); if(p.price!==6.99||p.variants[0].price!==6.99)process.exit(1)"
```

Expected: product and variant prices are `6.99`, compare-at prices are `18`.

- [ ] **Step 4: Run verification**

Run:

```powershell
npm run typecheck
npm test
```

Expected: type checking succeeds and all tests pass.

### Task 3: Deploy the catalog update

**Files:**
- Deploy: `scripts/ingest/output/products.generated.mjs`
- Deploy: `scripts/ingest/output/products.public.generated.mjs`

- [ ] **Step 1: Copy the generated catalog files to the server**

Use the existing SSH key and copy only the two runtime catalog modules into `/var/www/makelora/scripts/ingest/output/`, preserving all server secrets and unrelated files.

- [ ] **Step 2: Build and restart the application**

Run remotely from `/var/www/makelora`:

```bash
npm run build
sudo systemctl restart makelora.service
sudo systemctl is-active makelora.service
```

Expected: build succeeds and the service prints `active`.

### Task 4: Verify the live product and guest checkout

**Files:**
- Create: `output/playwright/dove-699-product.png`

- [ ] **Step 1: Open the live product page and take a fresh snapshot**

Open:

```text
https://makelora.com/products/dove-dove-d-odorant-femme-anti-transpirant-stick-original-50ml-80466468
```

Expected: the page displays `$6.99`, a compare-at price of `$18`, SKU `OBF-80466468`, and an enabled add-to-cart control.

- [ ] **Step 2: Add the item as a guest and enter checkout**

Use refs from the fresh Playwright snapshot to add one unit and navigate to `/checkout` without signing in.

Expected: the order summary contains one Dove item at `$6.99`.

- [ ] **Step 3: Verify Stripe Embedded Checkout**

Take a fresh checkout snapshot.

Expected: Stripe shows a USD 6.99 merchandise subtotal, United States-only shipping, existing shipping methods, and automatic tax calculation. Do not enter card details or submit payment.

- [ ] **Step 4: Capture the live product screenshot**

Save the screenshot to:

```text
output/playwright/dove-699-product.png
```

Expected: the screenshot clearly shows the product image, title, USD 6.99 price, size, and add-to-cart control.

- [ ] **Step 5: Report the product information**

Return the screenshot path, live URL, title, SKU, category, size, current price, compare-at price, and checkout verification result.
