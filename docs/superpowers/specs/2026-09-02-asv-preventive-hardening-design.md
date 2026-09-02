# Preventive ASV Readiness Hardening Design

## Objective

Prepare `makelora.com` for a future external ASV scan without claiming PCI compliance. The work provides a real DNS-only scanning hostname, eliminates the unintended public Next.js listener, keeps SSH available for ongoing administration, and records the remaining platform-attestation work.

## Confirmed boundaries

- SSH on TCP 22 remains available for the user and future assisted administration.
- `scan.makelora.com` will be a DNS-only A record targeting Alibaba Cloud public IPv4 `47.85.90.246`.
- The scan hostname serves the same real ORSC MAKEYON storefront as the primary domain. It is not a blank, reduced, or bypass page.
- Cloudflare Email Routing MX records remain unchanged.
- The result is readiness for a new ASV scan, not PCI compliance approval.

## Network and service changes

The `makelora.service` Next.js process currently listens on all interfaces at TCP 3002. Change its systemd `ExecStart` to bind `127.0.0.1`, while Nginx continues to proxy requests locally. This removes the unintended application-port exposure without changing public 80/443 or SSH 22.

Nginx receives a dedicated TLS virtual host for `scan.makelora.com`, proxying to the same local Next.js service and setting the same security headers as the main storefront. Before any Nginx change, back up `/etc/nginx` and the service unit with timestamped archive names. Every Nginx update requires `nginx -t` before reload.

## Probe-path handling

Only exact, confirmed obsolete forum/PHP probe paths return HTTP 410: `/member.php`, `/newreply.php`, and `/editpost.php`. The site does not use PHP, but no wildcard PHP block is introduced. Other unknown paths continue to follow normal Next.js 404 behavior.

## DNS and certificate

Create `scan.makelora.com` as a non-proxied Cloudflare A record with TTL auto. After DNS resolution points at Alibaba Cloud, issue a Let’s Encrypt certificate for the scan hostname, then verify HTTP redirects to HTTPS and the certificate chain.

## Verification

1. Backups exist before configuration changes.
2. `makelora.service` is active and only listens on `127.0.0.1:3002`.
3. `scan.makelora.com` resolves directly to the Alibaba Cloud public IP and serves the same visible store content over HTTPS.
4. Exact probe paths return 410 externally; normal product pages remain 200.
5. TLS 1.0 and 1.1 are rejected; TLS 1.2 and 1.3 complete.
6. Nginx syntax is valid before reload and the public 80/443 endpoints remain healthy.
7. Future approval still requires a new ASV report with zero FAIL items and any required platform attestation or AoSC process.
