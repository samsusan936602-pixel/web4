# Aliyun Migration and Stripe Removal Design

## Objective

Move the ORSC MAKEYON storefront from the retired AWS instance to Alibaba Cloud instance `47.85.90.246`, remove the existing Stripe payment channel from the website and Stripe account, and retain a safe non-payment checkout route for future gateway integration.

## Deployment target

- Provider: Alibaba Cloud ECS
- Public IPv4: `47.85.90.246`
- Operating system: Alibaba Cloud Linux 3.2104 LTS 64-bit
- SSH account: `root`, authenticated with the user-provided `web.pem`
- Existing open ports: HTTP 80, HTTPS 443, SSH 22

## Website deployment

The existing Next.js application will run as a systemd-managed Node service behind Nginx. Nginx will route `makelora.com` and `www.makelora.com` to the local application and terminate TLS certificates issued through Let's Encrypt. The Cloudflare DNS A records for root and www will be pointed to the Alibaba Cloud public IP after the server passes local health checks.

## Stripe removal

Remove all Stripe-specific frontend UI, server routes, SDK dependencies, Content Security Policy allowances, and environment variables. The following code paths are removed: checkout-session creation, session retrieval, webhook signature verification, and Stripe checkout mount logic. The Stripe dashboard endpoint whose URL is `https://makelora.com/api/stripe/webhook` is deleted after confirming it is the old website endpoint.

## Checkout behavior after removal

The cart remains usable. `/checkout` remains reachable so links do not break, but it shows a clear message that online payment is temporarily unavailable and provides `support@makelora.com` for help. It must not create a Stripe Session, mount a payment iframe, load Stripe scripts, or display payment-method controls.

## Verification

1. Build and type checking pass without Stripe packages.
2. The Alibaba Cloud systemd service is active and Nginx serves the app locally.
3. Public domain uses valid HTTPS after Cloudflare DNS change.
4. Product pages and guest cart work.
5. Checkout has no Stripe requests, scripts, iframe, or payment controls.
6. The targeted Stripe webhook endpoint is absent from the Stripe account.

## Safety boundaries

Only Stripe configuration clearly associated with `makelora.com` is deleted. No other Stripe account resources are modified. Existing unrelated dirty-worktree changes are preserved.
