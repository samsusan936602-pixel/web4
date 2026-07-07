import assert from 'node:assert/strict';
import test from 'node:test';
import {
  guides,
  getGuideBySlug,
  getIngredientBySlug,
  ingredientGlossary,
  guideCategoryLinks
} from '../../src/lib/content.mjs';

const bannedTerms = /\b(cure|treat|treatment|heal|healing|medical|acne|eczema|spf|sunscreen)\b/i;

test('guide library exposes shopper-facing routine and category education', () => {
  assert.ok(guides.length >= 6, 'guide library should cover routine and category education');
  assert.ok(guides.some((guide) => guide.kind === 'routine'), 'guide library should include routine guides');
  assert.ok(guides.some((guide) => guide.kind === 'category'), 'guide library should include category guides');

  for (const guide of guides) {
    assert.ok(guide.slug, 'guide needs a slug');
    assert.ok(guide.title, `${guide.slug} needs a title`);
    assert.ok(guide.summary.length > 40, `${guide.slug} needs a useful summary`);
    assert.ok(guide.categorySlugs.length > 0, `${guide.slug} needs category links`);
    assert.ok(guide.sections.length >= 3, `${guide.slug} needs substantive sections`);
    assert.doesNotMatch([guide.title, guide.summary, ...guide.sections.map((section) => `${section.heading} ${section.body}`)].join(' '), bannedTerms);
  }

  assert.equal(getGuideBySlug(guides[0].slug)?.slug, guides[0].slug);
  assert.ok(guideCategoryLinks(guides[0]).every((category) => category.slug && category.label));
});

test('ingredient glossary stays cosmetic and links to products plus guides', () => {
  assert.ok(ingredientGlossary.length >= 8, 'ingredient glossary should have enough launch content');

  for (const ingredient of ingredientGlossary) {
    assert.ok(ingredient.slug, 'ingredient needs a slug');
    assert.ok(ingredient.inci, `${ingredient.slug} needs an INCI display`);
    assert.ok(ingredient.skinFeel.length > 0, `${ingredient.slug} needs skin-feel signals`);
    assert.ok(ingredient.productSlugs.length > 0, `${ingredient.slug} needs product links`);
    assert.ok(ingredient.guideSlugs.length > 0, `${ingredient.slug} needs guide links`);
    assert.doesNotMatch([
      ingredient.name,
      ingredient.summary,
      ingredient.cosmeticRole,
      ingredient.editorialNote,
      ...ingredient.skinFeel
    ].join(' '), bannedTerms);
  }

  assert.equal(getIngredientBySlug(ingredientGlossary[0].slug)?.slug, ingredientGlossary[0].slug);
});
