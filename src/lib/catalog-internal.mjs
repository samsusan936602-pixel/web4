import { generatedProducts } from '../../scripts/ingest/output/products.generated.mjs';
import { ALLOWED_CATEGORIES, bannedClaimTerms } from './catalog.mjs';

export const internalProducts = generatedProducts;

export function validateCatalogForCompliance(items = internalProducts) {
  const categories = new Set(ALLOWED_CATEGORIES);
  const categoryViolations = [];
  const claimViolations = [];
  const variantViolations = [];
  const imageViolations = [];
  const allowedEvidence = new Set(['product_specification', 'supplier_documentation', 'commercial_license', 'manual_review', 'owned_demo_rationale']);

  for (const product of items) {
    if (!categories.has(product.category)) categoryViolations.push({ slug: product.slug, category: product.category });

    const requiredFormulaFields = [
      product.skinType?.length,
      product.concern?.length,
      product.format,
      product.size,
      product.inci?.length,
      product.ingredients?.length,
      product.usageDirections,
      product.warnings?.length,
      product.allergens?.length,
      product.batchTraceability?.lotCodeRequired
    ];
    if (requiredFormulaFields.some((value) => !value)) {
      claimViolations.push({ slug: product.slug, term: 'missing_formula_field' });
    }

    const publicCopy = [
      product.title,
      product.description,
      product.usageDirections,
      product.warnings.join(' '),
      product.benefitClaims.map((claim) => claim.copy).join(' ')
    ].join(' ').toLowerCase();
    for (const term of bannedClaimTerms) {
      if (publicCopy.includes(term)) claimViolations.push({ slug: product.slug, term });
    }

    if (!product.variants.length || !product.options.length) {
      variantViolations.push({ slug: product.slug, reason: 'missing_variants' });
    }
    for (const variant of product.variants) {
      if (!variant.sku || !variant.inventoryPolicy || !variant.selectedOptions) {
        variantViolations.push({ slug: product.slug, sku: variant.sku, reason: 'incomplete_variant' });
      }
    }

    if (!product.images || product.images.length < 2) imageViolations.push({ slug: product.slug, reason: 'too_few_images' });
    for (const image of product.images || []) {
      if (!image.sourceUrl || !image.sourceDomain || !image.licenseStatus || !image.ingestedAt || !image.imageHash) {
        imageViolations.push({ slug: product.slug, reason: 'missing_audit_fields' });
      }
      if (Number(image.width) < 1000 && Number(image.height) < 1000) {
        imageViolations.push({ slug: product.slug, reason: 'image_too_small' });
      }
    }

    for (const claim of product.benefitClaims || []) {
      if (!allowedEvidence.has(claim.evidenceLevel)) {
        claimViolations.push({ slug: product.slug, term: claim.evidenceLevel });
      }
    }
  }

  return { categoryViolations, claimViolations, variantViolations, imageViolations };
}
