# Aliyun Migration and Stripe Removal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the storefront from Alibaba Cloud and remove every Stripe-powered checkout path while preserving a safe cart and unavailable-payment checkout page.

**Architecture:** Replace the Stripe client with a static checkout-status component that reads only browser cart state. Remove the server Stripe API routes and SDK dependencies, then deploy the compiled Next.js app to Alibaba Cloud behind Nginx and a systemd service. Use Cloudflare DNS and Certbot for public HTTPS; delete only the Stripe webhook endpoint associated with the website.

**Tech Stack:** Next.js 15, React 19, Node.js, Nginx, systemd, Certbot, Cloudflare DNS, Stripe dashboard/API, Playwright CLI.

---

### Task 1: Lock checkout behavior without Stripe

**Files:**
- Modify: `scripts/tests/catalog.test.mjs`
- Modify: `scripts/tests/demo-storefront.test.mjs`

- [ ] **Step 1: Add a no-Stripe source contract test**

Add an assertion that recursively reads `src/components/CheckoutClient.tsx`, `src/app/api`, and `next.config.js` and rejects the case-insensitive terms `stripe`, `js.stripe.com`, and `/api/stripe`.

- [ ] **Step 2: Run the new test and confirm it fails**

Run:

```powershell
npm test -- --test-name-pattern="Stripe"
```

Expected: failure because the current checkout component, API routes, and CSP contain Stripe references.

### Task 2: Replace the embedded payment experience

**Files:**
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Remove Stripe imports, session polling, and embedded payment component**

Keep only cart loading and order-summary behavior. Remove `loadStripe`, `StripeEmbeddedCheckout`, `EmbeddedPayment`, `SessionStatus`, URL session handling, and all Stripe network requests.

- [ ] **Step 2: Render the unavailable-payment state**

For a non-empty cart, render:

```tsx
<div className="checkout-payment-unavailable" role="status">
  <LockKeyhole size={22} />
  <div>
    <strong>Online payment is temporarily unavailable.</strong>
    <p>Our checkout is being updated. Please contact support for help with an order.</p>
    <a className="secondary" href="mailto:support@makelora.com">Contact support</a>
  </div>
</div>
```

Change the checkout intro to state that payment is temporarily unavailable. Remove tax and final-total rows that reference Stripe; retain subtotal and standard shipping as order estimates.

- [ ] **Step 3: Add scoped styling**

Replace `.stripe-checkout-shell` styles with `.checkout-payment-unavailable` styles using the existing bordered panel and muted text tokens. No iframe styling remains.

- [ ] **Step 4: Run the focused tests**

Run:

```powershell
npm test -- --test-name-pattern="Stripe|checkout"
```

Expected: checkout behavior tests pass and the no-Stripe contract passes.

### Task 3: Remove Stripe server code and dependencies

**Files:**
- Delete: `src/app/api/stripe/checkout/route.ts`
- Delete: `src/app/api/stripe/session/route.ts`
- Delete: `src/app/api/stripe/webhook/route.ts`
- Delete: `src/lib/stripe.ts`
- Modify: `next.config.js`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Delete only the listed Stripe routes and library**

Remove the four explicit Stripe-only files. Do not delete any generic email, support, cart, or catalog modules.

- [ ] **Step 2: Remove Stripe CSP sources**

Set the relevant CSP directives to:

```js
`script-src ${devScriptSource}`,
"connect-src 'self'",
```

Remove the `frame-src` Stripe directive completely.

- [ ] **Step 3: Remove SDK dependencies**

Run:

```powershell
npm uninstall stripe @stripe/stripe-js
```

Expected: both packages are absent from `package.json` and the lockfile.

- [ ] **Step 4: Verify source and dependency removal**

Run:

```powershell
rg -n -i "stripe|js\.stripe\.com|/api/stripe" src next.config.js package.json package-lock.json
```

Expected: no output.

- [ ] **Step 5: Run complete local verification**

Run:

```powershell
npm run typecheck
npm test
npm run build
```

Expected: all commands exit with code 0.

### Task 4: Prepare and deploy the Alibaba Cloud service

**Files:**
- Create on server: `/etc/systemd/system/makelora.service`
- Create on server: `/etc/nginx/conf.d/makelora.conf`

- [ ] **Step 1: Verify root SSH access and baseline OS state**

Use:

```powershell
ssh -i "C:\Users\app\Desktop\新建文件夹\阿里云密钥\web.pem" root@47.85.90.246 "hostnamectl; node --version || true; nginx -v || true"
```

Expected: connection succeeds and reports the Alibaba Cloud instance.

- [ ] **Step 2: Install runtime packages**

On the server, install Node.js 22, Nginx, Certbot, and the Nginx Certbot plugin using the Alibaba Cloud Linux package manager. Confirm `node --version`, `nginx -v`, and `certbot --version` all succeed.

- [ ] **Step 3: Transfer application source without secrets or dependencies**

Archive the project excluding `.git`, `node_modules`, `.next`, `output`, `test-results`, `.playwright-cli`, deployment archives, and all local `.env*` files. Extract it to `/var/www/makelora`, run `npm ci`, and create an empty production environment file without `STRIPE_*` or `NEXT_PUBLIC_STRIPE_*` variables.

- [ ] **Step 4: Create and start systemd service**

Use this unit:

```ini
[Unit]
Description=ORSC MAKEYON Next.js storefront
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/var/www/makelora
EnvironmentFile=-/var/www/makelora/.env.production
ExecStart=/usr/bin/npm run start -- -p 3000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Build the app, enable the service, and verify `systemctl is-active makelora` reports `active`.

- [ ] **Step 5: Configure Nginx before TLS**

Create a port-80 server block for `makelora.com` and `www.makelora.com` proxying to `http://127.0.0.1:3000`, validate with `nginx -t`, reload Nginx, then verify local HTTP returns `200`.

### Task 5: Cut over DNS and enable HTTPS

**Files:**
- Modify remotely through Cloudflare API: A records for `makelora.com` and `www.makelora.com`

- [ ] **Step 1: Find the makelora.com Cloudflare zone and existing A records**

Use the existing Cloudflare API token from the secure server environment. List the zone and A records; record exact IDs and verify their old targets are not `47.85.90.246`.

- [ ] **Step 2: Update only root and www A records**

Point `@` and `www` to `47.85.90.246`, preserving all other record properties. Temporarily set both records to DNS-only for HTTP-01 validation.

- [ ] **Step 3: Wait for public resolution and issue certificates**

Verify both hostnames resolve to `47.85.90.246`; then run:

```bash
certbot --nginx -d makelora.com -d www.makelora.com --non-interactive --agree-tos -m support@makelora.com --redirect
```

Expected: certificate issued and HTTPS redirects work.

- [ ] **Step 4: Restore Cloudflare proxy mode**

Set the two A records back to proxied after the certificate is live.

### Task 6: Delete site-specific Stripe configuration

**Files:**
- Modify remotely: `/var/www/makelora/.env.production`
- Delete remotely: `https://makelora.com/api/stripe/webhook` endpoint in Stripe

- [ ] **Step 1: Verify no Stripe environment variables exist on Alibaba Cloud**

Run:

```bash
grep -n '^\(STRIPE\|NEXT_PUBLIC_STRIPE\)_' /var/www/makelora/.env.production || true
```

Expected: no output.

- [ ] **Step 2: Locate the targeted webhook endpoint through Stripe API**

Using the existing secure Stripe secret key only, list webhook endpoints and select the endpoint whose URL exactly equals `https://makelora.com/api/stripe/webhook`.

- [ ] **Step 3: Delete only the matching endpoint**

Delete the endpoint by its returned endpoint ID. Re-list webhooks and verify the exact URL is absent. Do not delete any other endpoint or Stripe resource.

### Task 7: Validate the public no-payment storefront

**Files:**
- Create: `output/playwright/aliyun-checkout-unavailable.png`

- [ ] **Step 1: Verify DNS and HTTPS headers**

Run:

```powershell
curl.exe -I https://makelora.com
curl.exe -I https://www.makelora.com
```

Expected: HTTPS success response and no Stripe domains in Content-Security-Policy.

- [ ] **Step 2: Perform guest product-to-checkout flow**

Use Playwright to open the Dove product, add one item without logging in, open checkout, and save a screenshot.

Expected: cart works, checkout shows unavailable-payment copy and support link, contains no Stripe iframe, and makes no Stripe network requests.

- [ ] **Step 3: Report migration outcome**

Return the Alibaba Cloud target IP, deployed domain URLs, Stripe removal confirmation, checkout behavior, and screenshot path. State that no live payment was submitted.
