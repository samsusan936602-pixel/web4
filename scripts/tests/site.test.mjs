import assert from 'node:assert/strict';
import test from 'node:test';
import { guides, ingredientGlossary } from '../../src/lib/content.mjs';
import { buildSitemapEntries } from '../../src/lib/sitemap.mjs';
import { absoluteUrl, baseMetadata, pageTitle } from '../../src/lib/site.mjs';

test('metadata helper accepts page title and clean beauty description overrides', () => {
  const metadata = baseMetadata({
    title: 'Demo Checkout',
    description: 'Static checkout preview.',
    path: '/checkout',
    image: '/images/hero-clinical.png'
  });

  assert.equal(pageTitle('Demo Checkout'), 'Demo Checkout | AURELIA LABS');
  assert.equal(pageTitle(), 'AURELIA LABS | Clean Clinical Beauty Storefront');
  assert.equal(metadata.title, 'Demo Checkout | AURELIA LABS');
  assert.equal(metadata.description, 'Static checkout preview.');
  assert.equal(metadata.alternates.canonical, absoluteUrl('/checkout'));
  assert.equal(metadata.openGraph.description, 'Static checkout preview.');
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
