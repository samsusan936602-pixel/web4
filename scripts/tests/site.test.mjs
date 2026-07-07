import assert from 'node:assert/strict';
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

  assert.equal(pageTitle('Checkout'), 'Checkout | AURELIA LABS');
  assert.equal(pageTitle(), 'AURELIA LABS | Clean Clinical Beauty Storefront');
  assert.equal(metadata.title, 'Checkout | AURELIA LABS');
  assert.equal(metadata.description, 'Static checkout.');
  assert.equal(metadata.alternates.canonical, absoluteUrl('/checkout'));
  assert.equal(metadata.openGraph.description, 'Static checkout.');
  assert.equal(metadata.twitter.card, 'summary_large_image');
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
  assert.equal(products.length, 150);
  assert.equal(categoryLandings.length, 6);
});
