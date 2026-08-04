# Dove $6.99 Test Product Price Design

## Objective

Change one existing storefront product to USD 6.99 so the live guest checkout flow can be verified with a low-value product.

## Selected product

- Product: Dove Original Antiperspirant Stick for Women, 50 ml
- SKU: `OBF-80466468`
- Slug: `dove-dove-d-odorant-femme-anti-transpirant-stick-original-50ml-80466468`
- Category: Deodorant
- Current price: USD 18.00
- New price: USD 6.99
- Compare-at price: retain USD 18.00 for a truthful previous-price display

## Data changes

Update the authoritative ingest source and regenerate or synchronize the generated public catalog records. The product-level price and its only variant price must both be USD 6.99. No other product, SKU, content, image, or inventory value changes.

## Checkout behavior

The existing server-side Stripe Checkout route must continue reading the price from the server catalog. A one-unit cart for this SKU must therefore create a USD 6.99 line item. Existing shipping and automatic-tax rules remain unchanged.

## Verification

1. Confirm catalog and variant prices both equal 6.99.
2. Run type checking and relevant automated tests.
3. Deploy the changed catalog to the existing server.
4. Verify the public product page shows $6.99 and can be added to the guest cart.
5. Verify the embedded Stripe checkout shows a USD 6.99 product subtotal before shipping and tax.
6. Capture and return a screenshot of the live product page plus its identifying information.

## Safety

Do not submit a live payment. Preserve all unrelated dirty-worktree changes and deploy only the files needed for this price update.
