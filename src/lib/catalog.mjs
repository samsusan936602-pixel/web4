import { publicGeneratedProducts } from '../../scripts/ingest/output/products.public.generated.mjs';

export const brand = {
  name: 'AURELIA LABS',
  legalName: 'Aurelia Labs, Inc.',
  tagline: 'Edited beauty essentials with transparent labels, soft textures, and fewer better steps.',
  market: 'United States'
};

export const ALLOWED_CATEGORIES = ['Cleansers', 'Serums', 'Moisturizers', 'Body Care', 'Scalp Care', 'Deodorant'];

export const bannedClaimTerms = [
  'cure',
  'treat',
  'treatment',
  'heal',
  'healing',
  'medical',
  'acne',
  'eczema',
  'acne treatment',
  'eczema treatment',
  'spf',
  'sunscreen'
];

export const categoryLandings = [
  { slug: 'cleansers', label: 'Cleansers', summary: 'Milks, gels, balms, and washes chosen for a comfortable rinse and soft after-feel.' },
  { slug: 'serums', label: 'Serums', summary: 'Focused cosmetic layers edited by texture, finish, and label clarity.' },
  { slug: 'moisturizers', label: 'Moisturizers', summary: 'Creams, gel creams, and lotions for cushion, softness, and daily comfort.' },
  { slug: 'body-care', label: 'Body Care', summary: 'Body wash, lotion, cream, and oil formats with polished skin feel.' },
  { slug: 'scalp-care', label: 'Scalp Care', summary: 'Lightweight wash and leave-on formats for a fresh-feeling routine.' },
  { slug: 'deodorant', label: 'Deodorant', summary: 'Clean-feel formats edited for glide, scent preference, and low residue.' }
];

export const products = publicGeneratedProducts;

export const policies = [
  policy('shipping', 'Shipping Policy', 'How AURELIA LABS shipping works once commerce is enabled.', 'Fulfillment', ['United States', 'Legal review required'], [
    section('Static storefront limitation', 'This static storefront does not ship products, collect payment, or create real orders. Checkout can save an order review in your browser so you can inspect the flow before commerce is enabled.'),
    section('Where we expect to ship', 'Before launch, AURELIA LABS expects to support shipping within the United States and its territories unless a product page or checkout step states otherwise. International availability, duties, and import responsibilities require final legal and operations review.'),
    section('Processing window', 'When real checkout is enabled, paid orders are expected to be prepared within 1-3 business days after address, payment, inventory, tax, and risk checks are complete. Business days exclude weekends and holidays.'),
    section('Delivery estimates', 'Standard and expedited delivery estimates should appear before payment. Carrier delays, weather events, address issues, and high-volume periods may extend delivery timing.', ['Standard delivery target: 3-6 business days after processing.', 'Expedited delivery target: 2-3 business days after processing.']),
    section('Address accuracy', 'Customers are responsible for entering a complete shipping address. If an address needs correction, contact support as quickly as possible; changes may not be possible once fulfillment begins.'),
    section('Lost or damaged packages', 'If a package is missing, damaged in transit, or marked delivered but not received, contact support with the order number, carrier details, photos when available, and the delivery address. Final replacement or refund handling depends on carrier review and applicable policy.')
  ]),
  policy('returns', 'Returns & Exchanges', 'Return and exchange rules for beauty products once commerce is enabled.', 'Support', ['30-day window draft', 'Hygiene review'], [
    section('Static storefront limitation', 'Return forms on this static storefront save requests in your browser only. No return authorization, label, refund, or exchange is created until live support systems are enabled.'),
    section('Return window', 'Before launch, AURELIA LABS expects to allow eligible returns within 30 days of delivery. The final window, exclusions, and required proof of purchase must be reviewed before real sales begin.'),
    section('Eligible condition', 'Items are expected to be returnable when unopened, unused, and in original packaging. Beauty products that are opened, used, missing seals, or altered may be final sale unless support confirms an exception.'),
    section('Non-returnable items', 'Gift cards, final sale items, samples, heavily discounted sets, and products flagged for hygiene reasons may be excluded from return eligibility. Product pages and checkout should identify final sale terms before payment.'),
    section('How to start a return', 'Use the returns page or contact support with your order number, email, item name, reason, and photos if the item arrived damaged or incorrect. Support will confirm eligibility and next steps.'),
    section('Refunds and exchanges', 'Approved refunds are expected to return to the original payment method after inspection. Exchanges depend on inventory and may be replaced by a refund if the requested item is unavailable.')
  ]),
  policy('privacy', 'Privacy Policy', 'How AURELIA LABS expects to handle personal information, cookies, consent, and privacy requests.', 'Privacy', ['Notice at collection', 'Browser-only static flow'], [
    section('Static storefront limitation', 'This static storefront keeps account, checkout, support, and consent activity in your browser. No real account, payment, shipment, or support record is transmitted from these static forms.'),
    section('Notice at collection', 'When commerce is enabled, AURELIA LABS may collect contact information, shipping information, order details, payment status tokens, customer account identifiers, device data, preference data, consent records, and support messages for the purposes described below.'),
    section('How information is used', 'Information may be used to provide the storefront, process orders, deliver products, respond to support requests, manage returns, remember preferences, send opted-in communications, improve the site, protect the business, and satisfy legal obligations.'),
    section('Service providers', 'AURELIA LABS may use service providers for hosting, checkout, payment processing, fulfillment, email, analytics, fraud prevention, customer support, privacy request management, and security. These providers should use information only for approved business purposes.'),
    section('Retention', 'Records should be retained only as long as needed for the purpose collected, including order support, tax, accounting, fraud prevention, dispute handling, consent records, and legal obligations. Final retention periods require legal review before launch.'),
    section('Your choices and rights', 'Depending on where you live, you may request access, correction, deletion, portability, opt-out of sale or sharing, restriction of certain uses, or appeal a privacy decision. Verification may be required before a request is fulfilled.'),
    section('Children', 'The storefront is not intended for children under 13. AURELIA LABS does not knowingly collect personal information from children through this static experience.')
  ]),
  policy('terms', 'Terms of Service', 'Terms for browsing and using the static AURELIA LABS storefront.', 'Legal', ['Static commerce', 'Counsel review required'], [
    section('Static checkout limitation', 'This storefront is a static shopping experience. It does not collect payment, create real orders, reserve inventory, create accounts on a server, or transmit support requests until live commerce services are enabled.'),
    section('Eligibility and account responsibility', 'You must be old enough to use online commerce services in your jurisdiction. If customer accounts are enabled later, you are responsible for keeping sign-in credentials secure and for activity under your account.'),
    section('Product information', 'Product names, sizes, ingredients, warnings, directions, prices, availability, and imagery are provided for shopping review and may change. Product packaging should be checked before use because packaging is the final reference for the item received.'),
    section('Pricing and availability', 'Prices, promotions, taxes, shipping rates, and availability may change before a real purchase is completed. AURELIA LABS may correct errors, limit quantities, or decline orders where permitted by law.'),
    section('Acceptable use', 'You agree not to misuse the site, interfere with security, scrape content at scale, submit false information, infringe rights, or use the storefront in a way that violates applicable law.'),
    section('Intellectual property', 'The AURELIA LABS name, site design, product presentation, copy, and creative assets are protected by intellectual property rights. You may not copy or reuse them except as allowed by law or written permission.'),
    section('Liability and disputes', 'Final limitation of liability, warranty, governing law, venue, arbitration or dispute path, and class action terms require legal review before launch. This page is not legal advice.')
  ]),
  policy('accessibility', 'Accessibility Statement', 'Our accessibility target and support path for shoppers.', 'Accessibility', ['WCAG 2.2 AA target', 'Support response target'], [
    section('Our target', 'AURELIA LABS aims to design and maintain a storefront that conforms to WCAG 2.2 Level AA where reasonably achievable. Accessibility is part of design, content, engineering, and support review.'),
    section('Current static experience', 'The static storefront is built with semantic headings, keyboard-reachable controls, visible focus states, alternative text for product images, and responsive layouts. Some commerce workflows remain simulated until live services are enabled.'),
    section('Known limitations', 'Some third-party checkout, payment, account, analytics, or support tools may have their own accessibility behavior after launch. Those tools should be reviewed before any real customer data or payment flow is enabled.'),
    section('Feedback', 'If you experience difficulty using the site, contact support with the page URL, device, browser, assistive technology if you are comfortable sharing it, and a short description of the barrier.'),
    section('Response and remediation', 'AURELIA LABS expects to acknowledge accessibility feedback within 2 business days after support systems are live and to prioritize fixes based on severity, shopper impact, and implementation scope.')
  ]),
  policy('california-privacy', 'California Privacy Notice', 'Additional California privacy disclosures for AURELIA LABS shoppers.', 'Privacy', ['CCPA/CPRA draft', 'Appeal workflow'], [
    section('Static storefront limitation', 'California privacy controls on this static storefront save preferences in your browser only. They do not submit a verified request to a server.'),
    section('Categories of information', 'When commerce is enabled, categories may include identifiers, commercial information, internet activity, geolocation derived from IP address, preference information, support content, and inferences used to personalize the shopping experience.'),
    section('Sources and purposes', 'Information may come from you, your browser, service providers, commerce partners, and support interactions. Purposes include storefront operation, order fulfillment, customer care, analytics, security, legal compliance, and opted-in marketing.'),
    section('Sale or sharing', 'AURELIA LABS should not sell personal information for money. Some analytics or advertising tools may be considered sharing under California law and should honor opt-out choices and Global Privacy Control where required.'),
    section('Sensitive information', 'The storefront should not request sensitive personal information unless necessary for a specific lawful purpose. Any future sensitive data workflow requires legal and security review.'),
    section('Rights, verification, and appeal', 'California residents may request access, correction, deletion, opt-out, limitation of certain sensitive information uses, and non-discrimination. Requests may require verification, and denied requests should include an appeal path.'),
    section('Authorized agents', 'An authorized agent may submit a request where permitted by law. AURELIA LABS may require proof of authorization and may ask the shopper to verify their identity directly.')
  ]),
  policy('do-not-sell-share', 'Do Not Sell or Share My Personal Information', 'How opt-out choices and browser privacy signals should work.', 'Privacy', ['Opt-out', 'GPC recognition'], [
    section('Your opt-out choice', 'Use the privacy preference center to opt out of sale or sharing for targeted advertising where required by law. In the static storefront, the choice is stored only in this browser.'),
    section('Global Privacy Control', 'If your browser sends a recognized Global Privacy Control signal, AURELIA LABS should treat it as an opt-out of sale or sharing for that browser where required.'),
    section('Effect of opting out', 'Opting out may disable or limit marketing cookies, advertising personalization, and some measurement tools. Essential site functionality should remain available.'),
    section('Browser-only limitation', 'Because this is a static storefront, the current control does not update a server profile, merchant database, or advertising partner. Live implementation must connect the choice to consent systems.'),
    section('Updating choices', 'You can revisit the privacy or cookie policy pages to update choices in this browser. Clearing local storage or using another browser may reset static preferences.')
  ]),
  policy('cookie-policy', 'Cookie Policy', 'How cookies and browser storage should support the AURELIA LABS storefront.', 'Privacy', ['Cookie choices', 'Preference storage'], [
    section('Static storefront limitation', 'Cookie choices on this static storefront are saved in your browser only. They do not update a server-side consent record until live consent services are connected.'),
    section('Essential storage', 'Essential cookies or local storage may support cart contents, checkout progress, account display, security, privacy choices, and site reliability. These are needed for core storefront behavior.'),
    section('Analytics storage', 'Analytics tools may help measure page performance, product interest, navigation paths, and errors. Analytics should respect consent choices and privacy signals where required.'),
    section('Marketing storage', 'Marketing cookies may support email attribution, advertising measurement, and audience controls after launch. Marketing storage should be off when a sale/share opt-out or Global Privacy Control signal applies.'),
    section('Preference storage', 'Preference storage may remember region, filters, wishlists, recently viewed items, consent choices, and accessibility-friendly settings on the device.'),
    section('Browser controls', 'You can block or delete cookies through your browser. Some site features may need browser storage to keep cart, preference, and privacy choices available.')
  ]),
  policy('contact', 'Contact', 'How to reach AURELIA LABS customer care.', 'Support', ['Customer care', 'Response window'], [
    section('Static storefront limitation', 'Contact forms on this static storefront save local confirmation states only. No message is transmitted to customer care until live support tools are connected.'),
    section('Support topics', 'Customer care can help with product questions, order review questions, shipping, returns, accessibility, privacy requests, product quality reports, and intellectual property notices.'),
    section('Expected response window', 'After launch, AURELIA LABS expects to acknowledge most support messages within 2 business days. Complex privacy, accessibility, product quality, or rights notices may take longer.'),
    section('Information to include', 'Include your email, order number if available, product name, SKU, lot code if relevant, photos if useful, and a clear description of the question or issue.'),
    section('Mailing address placeholder', 'AURELIA LABS will publish a verified legal mailing address before real commerce, privacy requests, or formal notices are accepted.')
  ]),
  policy('order-cancellations', 'Order Cancellations', 'How order changes and cancellations should work after real checkout is enabled.', 'Orders', ['Before fulfillment', 'Address edits'], [
    section('Static storefront limitation', 'The checkout flow currently saves an order review in your browser only. There is no real order to cancel, edit, refund, or ship from this static storefront.'),
    section('Cancellation timing', 'When live checkout is enabled, customers should contact support as quickly as possible to request cancellation. Cancellation may not be possible after fulfillment has started.'),
    section('Address edits', 'Address changes may be possible before fulfillment begins. Customers should provide the order number, email, original address, and corrected address.'),
    section('Review and security', 'Orders may be paused, declined, or cancelled if payment, inventory, risk, tax, address, or policy review requires it. Customers should receive a clear notice where legally required.'),
    section('Refund timing', 'If a paid order is cancelled, refunds should return to the original payment method. Bank or card processing time may vary.')
  ]),
  policy('marketing-communications', 'Marketing Communications', 'Newsletter and marketing consent terms for AURELIA LABS.', 'Marketing', ['Opt-in only', 'Unsubscribe'], [
    section('Consent', 'AURELIA LABS should send marketing emails or texts only when you opt in or where otherwise permitted by law. No purchase should be required to subscribe.'),
    section('What we may send', 'Messages may include product launches, routine education, editorial content, promotions, back-in-stock notices, surveys, and brand updates. Frequency may vary.'),
    section('Unsubscribe', 'Each marketing email should include an unsubscribe link. Text programs, if added later, should include clear opt-out instructions before enrollment.'),
    section('Service messages', 'Transactional or service messages about orders, accounts, privacy requests, returns, or support may still be sent even if you opt out of marketing.'),
    section('Privacy', 'Marketing choices should be handled according to the Privacy Policy and Cookie Policy. Consent records should include timestamp, source, and preference details after launch.')
  ]),
  policy('prop-65', 'California Proposition 65 Notice', 'California warning policy for listed substances when applicable.', 'Compliance', ['California notice', 'Product review'], [
    section('Purpose', 'California Proposition 65 requires warnings for certain exposures to listed substances. Whether a warning is needed depends on the product, formula, packaging, and exposure context.'),
    section('Product review', 'Before sale into California, AURELIA LABS should review formulas, packaging, and product information for any warning obligation.'),
    section('Warning placement', 'If a warning is required, it should be clear, product-specific, and shown before purchase as required by applicable rules.'),
    section('Static storefront limitation', 'The current static storefront does not complete sales into California. Proposition 65 review must be finalized before real checkout is enabled.'),
    section('Questions', 'Customers can contact support with product name, SKU, lot code, and any packaging question so customer care can route the inquiry.')
  ]),
  policy('ingredient-standards', 'Ingredient Standards', 'How INCI, ingredient purpose, fragrance notes, allergens, and batch details are presented.', 'Product Safety', ['INCI visible', 'Packaging reference'], [
    section('INCI display', 'Product pages aim to show INCI names, format, size, usage directions, warnings, allergen notes, scent notes, SKU, and batch traceability where available.'),
    section('Packaging as final reference', 'Because formulas, packaging, and label statements can change, the packaging on the item received should be checked before use.'),
    section('Fragrance and allergens', 'Fragrance, aroma components, and allergen notes should be presented clearly where available. Customers with sensitivities should review the product label and contact support with questions.'),
    section('Batch changes', 'Batch, lot, or packaging updates may lead to differences between site content and the item received. AURELIA LABS should update product pages promptly when verified changes are available.'),
    section('Ingredient questions', 'For ingredient questions, contact support with the product name, SKU, lot code, and photo of the package label if available.')
  ]),
  policy('claims-substantiation', 'Claims & Substantiation', 'How AURELIA LABS keeps cosmetic copy within responsible boundaries.', 'Compliance', ['Cosmetic scope', 'Evidence review'], [
    section('Cosmetic-scope language', 'Public copy should stay within appearance, feel, cleansing, freshness, softness, comfort, scent, texture, and routine language.'),
    section('No regulated outcome promises', 'AURELIA LABS product copy should not promise outcomes reserved for regulated products or imply that a cosmetic changes body structure or function.'),
    section('Evidence review', 'Claims should be supported by product specifications, formula rationale, packaging review, customer-use context, or other appropriate substantiation before publication.'),
    section('Shopper questions', 'If you have a question about a claim, contact support with the product name, claim text, and page URL so the team can review it.'),
    section('Updates', 'AURELIA LABS may revise product copy as formulas, packaging, research, regulations, or internal review standards change.')
  ]),
  policy('product-issue-reporting', 'Product Issue Reporting', 'How product quality and safety reports should be submitted.', 'Product Safety', ['Lot code ready', 'Support escalation'], [
    section('Static storefront limitation', 'Product issue forms on this static storefront save locally only. They do not submit a report to customer care until live support tools are enabled.'),
    section('What to include', 'Include product name, SKU, lot code, order number if available, date used, photos if available, a description of what happened, and your contact information for follow-up.'),
    section('Photos and packaging', 'Photos of the product, packaging, lot code, and shipping materials can help support review. Do not include unnecessary personal information in photos.'),
    section('Response path', 'After launch, customer care should acknowledge product quality reports, route urgent issues for review, and provide next steps based on the information submitted.'),
    section('Urgent situations', 'If you believe you need urgent assistance, contact local emergency services or a qualified professional. The storefront is not a crisis response channel.')
  ]),
  policy('intellectual-property', 'Intellectual Property & Image Notice', 'How AURELIA LABS handles brand assets, product media, and rights notices.', 'Legal', ['Rights notice', 'Takedown contact'], [
    section('AURELIA LABS materials', 'The AURELIA LABS name, site design, product presentation, copy, icons, and brand assets are protected by intellectual property rights.'),
    section('Product images', 'Product images are used to help shoppers identify products and inspect packaging. Internal review details are not part of public storefront content.'),
    section('Third-party marks', 'Third-party product names, brands, and marks belong to their respective owners and are used for product identification where applicable.'),
    section('User submissions', 'If you submit photos, reviews, or support materials after launch, additional submission terms may apply and should be presented before collection.'),
    section('Rights notices', 'For intellectual property questions or takedown requests, contact support with the URL, description of the work or mark, your contact information, and any authorization details.')
  ])
];

function policy(slug, title, summary, category, meta, sections) {
  return { slug, title, summary, category, meta, sections };
}

function section(heading, body, items) {
  return { heading, body, items };
}

export function slugify(value) {
  return String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function categoryPath(categorySlug) {
  return `/categories/${categorySlug}`;
}

export function formatPrice(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export function getProductBySlug(slug) {
  return products.find((product) => product.slug === slug);
}

export function getCategoryBySlug(slug) {
  return categoryLandings.find((category) => category.slug === slug);
}

export function getProductsByCategory(label) {
  return products.filter((product) => product.category === label);
}

export function buildCartLine(product, variantId, quantity = 1) {
  const variant = product.variants.find((item) => item.id === variantId || item.variantId === variantId) || product.variants[0];
  return {
    productId: product.id,
    variantId: variant.id || variant.variantId,
    sku: variant.sku,
    title: product.title,
    quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
    unitPrice: variant.price,
    currency: 'USD',
    image: product.image,
    selectedOptions: variant.selectedOptions
  };
}

export function publicProductForStructuredData(product) {
  return {
    name: product.title,
    description: product.seoDescription || product.description,
    image: product.images.map((image) => image.src),
    sku: product.variants[0]?.sku || product.sku,
    brand: { '@type': 'Brand', name: product.vendor || brand.name },
    category: product.category,
    offers: product.variants.map((variant) => ({
      '@type': 'Offer',
      sku: variant.sku,
      price: variant.price,
      priceCurrency: product.currency,
      availability: variant.inventoryPolicy === 'demo_limited' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      name: `${product.title} ${Object.values(variant.selectedOptions).join(' ')}`
    }))
  };
}
