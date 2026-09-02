import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { categoryLandings, policies, products } from '../../src/lib/catalog.mjs';
import { guides, ingredientGlossary } from '../../src/lib/content.mjs';
import { buildSitemapEntries } from '../../src/lib/sitemap.mjs';
import { absoluteUrl, baseMetadata, pageTitle } from '../../src/lib/site.mjs';

test('metadata helper accepts page title and clean beauty description overrides', () => {
  const metadata = baseMetadata({
    title: 'Checkout',
    description: 'Static checkout.',
    path: '/checkout',
    image: '/images/hero-clinical.png'
  });

  assert.equal(pageTitle('Checkout'), 'Checkout | ORSC MAKEYON');
  assert.equal(pageTitle(), 'ORSC MAKEYON | Clean Clinical Beauty Storefront');
  assert.equal(metadata.title, 'Checkout | ORSC MAKEYON');
  assert.equal(metadata.description, 'Static checkout.');
  assert.equal(metadata.alternates.canonical, absoluteUrl('/checkout'));
  assert.equal(metadata.openGraph.description, 'Static checkout.');
  assert.equal(metadata.twitter.card, 'summary_large_image');
});

test('contact and footer render company details from the shared brand record', () => {
  const contactPage = readFileSync('src/app/contact/page.tsx', 'utf8');
  const storefrontClient = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
  assert.ok(contactPage.includes("import { brand } from '@/lib/catalog.mjs'"));
  for (const field of ['legalName', 'entityId', 'entityType', 'jurisdiction', 'mailingAddress', 'phoneNumber']) {
    assert.ok(contactPage.includes(`brand.${field}`), `contact page should render brand.${field}`);
  }
  assert.ok(storefrontClient.includes('{brand.legalName}'));
  assert.ok(storefrontClient.includes('href="tel:+18602135468"'));
});

test('sitemap includes guide and ingredient content routes', () => {
  const urls = new Set(buildSitemapEntries(new Date('2026-07-06')).map((entry) => entry.url));

  assert.ok(urls.has(absoluteUrl('/guides')));
  assert.ok(urls.has(absoluteUrl('/ingredients')));
  for (const guide of guides) {
    assert.ok(urls.has(absoluteUrl(`/guides/${guide.slug}`)), `${guide.slug} missing from sitemap`);
  }
  for (const ingredient of ingredientGlossary) {
    assert.ok(urls.has(absoluteUrl(`/ingredients/${ingredient.slug}`)), `${ingredient.slug} missing from sitemap`);
  }
});

test('sitemap includes all static commerce routes, categories, products, and policies', () => {
  const urls = new Set(buildSitemapEntries(new Date('2026-07-07')).map((entry) => entry.url));
  for (const route of ['/', '/account', '/checkout', '/orders', '/help', '/contact', '/returns', '/guides', '/ingredients', '/policies']) {
    assert.ok(urls.has(absoluteUrl(route)), `${route} missing from sitemap`);
  }
  for (const category of categoryLandings) {
    assert.ok(urls.has(absoluteUrl(`/categories/${category.slug}`)), `${category.slug} category missing from sitemap`);
  }
  for (const product of products) {
    assert.ok(urls.has(absoluteUrl(`/products/${product.slug}`)), `${product.slug} product missing from sitemap`);
  }
  for (const policy of policies) {
    assert.ok(urls.has(absoluteUrl(`/policies/${policy.slug}`)), `${policy.slug} policy missing from sitemap`);
  }
  assert.ok(products.length >= 120);
  assert.equal(categoryLandings.length, 6);
});

test('storefront product count copy is derived from the current catalog', () => {
  const storefrontClient = readFileSync('src/components/StorefrontClient.tsx', 'utf8');
  assert.equal(storefrontClient.includes('150 products'), false);
  assert.ok(storefrontClient.includes('{products.length} products'));
});

test('checkout does not include Stripe code or payment requests', () => {
  const checkout = readFileSync('src/components/CheckoutClient.tsx', 'utf8');
  const config = readFileSync('next.config.js', 'utf8');
  const source = `${checkout}\n${config}`.toLowerCase();

  assert.equal(source.includes('stripe'), false);
  for (const route of ['checkout', 'session', 'webhook']) {
    assert.equal(existsSync(`src/app/api/stripe/${route}/route.ts`), false);
  }
  assert.equal(existsSync('src/lib/stripe.ts'), false);
});

test('ASV scan deployment templates bind the app locally and return direct 410 probe responses', () => {
  const service = readFileSync('deploy/aliyun/makelora.service', 'utf8');
  const scanConfig = readFileSync('deploy/aliyun/makelora-scan.nginx.conf', 'utf8');

  assert.ok(service.includes('ExecStart=/usr/local/bin/npm run start -- -H 127.0.0.1 -p 3002'));
  assert.ok(scanConfig.includes('server_name scan.makelora.com;'));
  assert.ok(scanConfig.includes('proxy_pass http://127.0.0.1:3002;'));
  for (const probePath of ['/member.php', '/newreply.php', '/editpost.php']) {
    assert.ok(scanConfig.includes(`location = ${probePath} { return 410; }`));
  }
});
