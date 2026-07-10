# ORSC MAKEYON Brand and Legal Information Design

## Goal

Present ORSC MAKEYON consistently across the storefront while publishing only the company information customers reasonably need for identity, support, and legal transparency.

## Brand identity

- Use `ORSC MAKEYON` as the customer-facing brand everywhere.
- Use `ORSC MAKEYON INC` only where the legal entity name is appropriate.
- Replace remaining customer-visible `Aurelia` and `Aurelia Beauty Edit` references with ORSC MAKEYON language.
- Keep existing browser storage keys unchanged so returning visitors do not lose carts, wishlists, consent choices, or locally saved requests.
- Internal package names may remain unchanged when they are not exposed to customers or search engines.

## Public company information

The following information may be published:

- Legal name: ORSC MAKEYON INC
- Entity ID: 20261739934
- Entity type: Corporation
- Jurisdiction: Colorado
- Legal business address: 1800 Wazee St STE 301, Denver, Colorado 80202
- Customer care phone: 860-213-5468

The following information must not be published:

- Officer, director, incorporator, or legal representative names
- Bank routing numbers or account numbers
- Bank or financial institution addresses
- Source annotations, clipboard identifiers, internal reference strings, or document-processing markers

## Presentation

### Global footer

Keep the footer compact. Show the ORSC MAKEYON brand, the legal entity name, customer care phone number, copyright, and links to Contact and Legal/Policy pages. Do not put the full corporate record in the footer.

### Contact and legal surfaces

Show the full approved public company record on the Contact page and in the existing Contact legal policy. Use plain labels so customers can distinguish the brand name from the legal entity name.

### Metadata and structured data

Use `ORSC MAKEYON` for site names and page titles. Extend Organization JSON-LD with the approved legal name, phone number, and postal address. Set the production site URL to `https://makelora.com` when deployed.

### Product catalog

Replace remaining `Aurelia Beauty Edit` collection and tag values in public generated catalog data with `ORSC MAKEYON Beauty Edit`, preserving product identity, SKU, vendor, image, and pricing data.

## Verification

- Search source and generated public data for customer-visible `Aurelia` references.
- Add or update automated tests for brand name, company details, privacy exclusions, metadata, and Organization JSON-LD.
- Run type checking, the full unit test suite, public build-output scanning, and a production build.
- Verify the home footer, Contact page, Contact policy, and one product page at desktop and mobile widths.
- Deploy only after local verification passes, then verify the same routes on the server.

## Deployment boundary

The branding change is independent of AWS networking. EC2 security-group changes may open inbound TCP 80 and 443 for this instance. DNS changes should point `makelora.com` and `www.makelora.com` to a stable Elastic IP before enabling HTTPS. Certificate issuance happens only after public DNS and ports are verified.
