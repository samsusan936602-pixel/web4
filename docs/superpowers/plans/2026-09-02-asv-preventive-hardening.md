# Preventive ASV Readiness Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prepare the Alibaba Cloud storefront for a future ASV scan by providing a real DNS-only scan hostname, binding Next.js to loopback, and giving only confirmed obsolete probe paths a direct 410 response.

**Architecture:** Nginx remains the sole public frontend on 80/443 and proxies both the primary and scan hostnames to the same local Next.js process on `127.0.0.1:3002`. Cloudflare exposes `scan.makelora.com` directly to the Alibaba Cloud IP solely so an ASV can inspect the real origin; no legitimate mail or primary-domain DNS records are changed.

**Tech Stack:** Alibaba Cloud Linux 3, systemd, Nginx, Next.js 15, Cloudflare DNS, Certbot, OpenSSL, external ASV scanner.

---

### Task 1: Test deployment templates before changing the server

**Files:**
- Modify: `scripts/tests/site.test.mjs`
- Modify: `deploy/aliyun/makelora.service`
- Create: `deploy/aliyun/makelora-scan.nginx.conf`

- [ ] **Step 1: Add the failing template contract test**

Add a test that reads the service and scan Nginx template and asserts:

```js
assert.ok(service.includes('ExecStart=/usr/local/bin/npm run start -- -H 127.0.0.1 -p 3002'));
assert.ok(scanConfig.includes('server_name scan.makelora.com;'));
assert.ok(scanConfig.includes('proxy_pass http://127.0.0.1:3002;'));
for (const path of ['/member.php', '/newreply.php', '/editpost.php']) {
  assert.ok(scanConfig.includes(`location = ${path} { return 410; }`));
}
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --test scripts/tests/site.test.mjs
```

Expected: FAIL because the service has no `-H 127.0.0.1` and the scan template does not exist.

- [ ] **Step 3: Implement minimal templates**

Update the systemd template `ExecStart` to:

```ini
ExecStart=/usr/local/bin/npm run start -- -H 127.0.0.1 -p 3002
```

Create a port-80 scan server containing:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name scan.makelora.com;

    location = /member.php { return 410; }
    location = /newreply.php { return 410; }
    location = /editpost.php { return 410; }

    location / {
        proxy_pass http://127.0.0.1:3002;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

- [ ] **Step 4: Re-run the focused test**

Run:

```powershell
node --test scripts/tests/site.test.mjs
```

Expected: PASS.

### Task 2: Back up and harden the Alibaba Cloud service

**Files:**
- Backup on server: `/root/asv-backup-<UTC timestamp>/nginx.tar.gz`
- Backup on server: `/root/asv-backup-<UTC timestamp>/makelora.service`
- Modify on server: `/etc/systemd/system/makelora.service`

- [ ] **Step 1: Confirm SSH retention**

Record that TCP 22 remains intentionally open. Do not change the Alibaba Cloud security group, `sshd`, firewalld SSH service, or SSH port.

- [ ] **Step 2: Create server backups before modification**

Create a timestamped directory under `/root`, archive `/etc/nginx`, and copy the current `makelora.service`. Print the exact backup paths.

- [ ] **Step 3: Deploy the loopback service unit**

Install the tested unit to `/etc/systemd/system/makelora.service`, run `systemctl daemon-reload`, restart the service, and verify:

```bash
systemctl is-active makelora.service
ss -lntp | grep 3002
```

Expected: service is `active`; 3002 is bound only to `127.0.0.1` and/or `::1`, not `0.0.0.0` or `*`.

### Task 3: Add the real DNS-only scanning hostname

**Files:**
- Create remotely in Cloudflare: `scan.makelora.com` A record

- [ ] **Step 1: Check for existing scan record**

List the exact `scan.makelora.com` record. If it exists and points to a different IP or is proxied, stop and report the conflict.

- [ ] **Step 2: Create the DNS-only A record**

Create `scan.makelora.com` → `47.85.90.246` with `proxied: false` and TTL auto.

- [ ] **Step 3: Verify direct resolution**

Use independent resolvers or the source host’s resolver to confirm that `scan.makelora.com` returns `47.85.90.246`. It must not resolve to Cloudflare proxy addresses.

### Task 4: Add and certify the scan virtual host

**Files:**
- Modify on server: `/etc/nginx/conf.d/makelora-scan.conf`
- Modify through Certbot: `/etc/nginx/conf.d/makelora-scan.conf`

- [ ] **Step 1: Deploy the tested HTTP scan config**

Copy the scan Nginx template into `/etc/nginx/conf.d/makelora-scan.conf`.

- [ ] **Step 2: Validate Nginx before reload**

Run:

```bash
nginx -t
systemctl reload nginx
```

Expected: syntax validation succeeds before reload.

- [ ] **Step 3: Issue the scan-host certificate**

Run:

```bash
certbot --nginx -d scan.makelora.com --non-interactive --agree-tos -m support@makelora.com --redirect
```

Expected: certificate is issued and Nginx remains healthy.

- [ ] **Step 4: Re-run Nginx validation and external HTTP checks**

Run `nginx -t`, confirm `https://scan.makelora.com/` returns 200, and confirm HTTP redirects to HTTPS.

### Task 5: Verify scan behavior and document readiness limits

**Files:**
- Create: `docs/asv-preflight-2026-09-02.md`

- [ ] **Step 1: Verify exact probe paths and normal application content**

From an external client:

```bash
curl -skI https://scan.makelora.com/member.php
curl -skI https://scan.makelora.com/newreply.php
curl -skI https://scan.makelora.com/editpost.php
curl -skI https://scan.makelora.com/products/dove-dove-d-odorant-femme-anti-transpirant-stick-original-50ml-80466468
```

Expected: the three probe paths return 410; the product returns 200.

- [ ] **Step 2: Verify TLS protocol posture**

Use OpenSSL against `scan.makelora.com:443` and record:

```bash
openssl s_client -connect scan.makelora.com:443 -servername scan.makelora.com -tls1
openssl s_client -connect scan.makelora.com:443 -servername scan.makelora.com -tls1_1
openssl s_client -connect scan.makelora.com:443 -servername scan.makelora.com -tls1_2
openssl s_client -connect scan.makelora.com:443 -servername scan.makelora.com -tls1_3
```

Expected: TLS 1.0/1.1 fail; TLS 1.2/1.3 succeed.

- [ ] **Step 3: Record ASV readiness report**

Write the preflight report with host scope, service bindings, DNS-only proof, TLS outcome, exact 410 outcomes, preserved SSH policy, and explicit statement that a future ASV scan plus platform scope/special-note/final-approval workflow is still required.

- [ ] **Step 4: Run final code and deployment checks**

Run:

```powershell
npm run typecheck
npm test
```

Then verify `makelora.service` is active, both the main and scan hostnames return HTTPS 200 for normal pages, and no payment integration has been restored.
