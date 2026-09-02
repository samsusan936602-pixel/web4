# ASV Preflight — 2026-09-02

## Scope

- Primary application: `makelora.com`
- Direct scanning hostname: `scan.makelora.com`
- Origin: Alibaba Cloud public IPv4 `47.85.90.246`
- Scan hostname DNS mode: Cloudflare DNS-only
- IPv6: no scan-host AAAA record found through public DNS-over-HTTPS

`scan.makelora.com` serves the same ORSC MAKEYON Next.js storefront as the primary hostname. It is not a placeholder or scanner-only page.

## Changes applied

### Backups

Before configuration changes, the server created:

- `/root/asv-backup-20260902T105811Z/nginx.tar.gz`
- `/root/asv-backup-20260902T105811Z/makelora.service`

### Application listener

- File: `/etc/systemd/system/makelora.service`
- Change: Next.js now starts with `-H 127.0.0.1 -p 3002`.
- Verification: `makelora.service` is active and 3002 listens only on `127.0.0.1`.

### Scan hostname and TLS

- Cloudflare A record: `scan.makelora.com` → `47.85.90.246`, DNS-only.
- Nginx: `/etc/nginx/conf.d/makelora-scan.conf` proxies the scan hostname to `127.0.0.1:3002`.
- Certificate: Let’s Encrypt certificate issued for `scan.makelora.com`.
- Nginx procedure: `nginx -t` completed successfully before reload and after Certbot deployment.

### Exact obsolete probe paths

The scan virtual host returns HTTP 410 only for:

- `/member.php`
- `/newreply.php`
- `/editpost.php`

No wildcard PHP block was added.

## Verification evidence

| Check | Result |
| --- | --- |
| Public DNS-over-HTTPS A query for `scan.makelora.com` | `47.85.90.246` |
| Public DNS-over-HTTPS AAAA query | no AAAA answer |
| HTTP `scan.makelora.com/` | 301 to HTTPS |
| HTTPS `scan.makelora.com/` | 200 with the storefront CSP and security headers |
| HTTPS normal product page | 200 |
| HTTPS `/member.php`, `/newreply.php`, `/editpost.php` | 410 |
| TLS 1.0 | rejected with protocol-version alert |
| TLS 1.1 | rejected with protocol-version alert |
| TLS 1.2 | successful verified connection |
| TLS 1.3 | successful verified connection |
| Application listener 3002 | loopback-only |

## Known scope and remaining risks

- SSH TCP 22 remains intentionally public at the user’s direction to retain remote administration. The current SSH daemon allows root login and password authentication. This is an ASV-relevant management-service risk and may be flagged depending on the scanner’s CVE and policy results.
- No independent third-party port scanner was available in this environment. Local direct port checks were not used as evidence because local transparent-proxy routing produced unreliable results. Use the ASV’s external scan against `scan.makelora.com` for authoritative port and service discovery.
- Nginx is installed from the Alibaba Cloud Linux system package. Package version alone is not treated as proof of vulnerability because vendor backports can change effective patch status.
- Cloudflare Email Routing MX records were left unchanged.

## Next platform steps

1. Submit `scan.makelora.com` to the ASV as the real DNS-only scanning hostname.
2. Review the new report’s actual `PCI Compliant? = FAIL` rows before making further server changes.
3. Complete any required scope validation, Special Note declaration, vulnerability dispute, final ASV approval, merchant attestation, and AoSC download in the applicable platform.

## Conclusion

Local and public preflight checks support a new ASV scan. This is not PCI compliance approval; a new ASV report with zero failure items and the required platform approval or attestation workflow remains necessary.
