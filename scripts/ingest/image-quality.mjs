export const APPROVED_LICENSE_STATUSES = new Set([
  'authorized_supplier_feed',
  'owned_demo',
  'open_beauty_facts_cc_by_sa',
  'commercial_license',
  'official_api',
  'public_ecommerce_image',
  'user_provided_rights_confirmed'
]);

function clean(value) {
  return String(value || '').trim();
}

export function evaluateImageQuality(image = {}, options = {}) {
  const minDimension = Number(options.minDimension) || 1000;
  const minQualityScore = Number(options.minQualityScore) || 0.72;
  const reasons = [];
  const src = clean(image.src);
  const width = Math.max(0, Math.round(Number(image.width) || 0));
  const height = Math.max(0, Math.round(Number(image.height) || 0));
  const qualityScore = Number(image.qualityScore) || 0;
  const sourceUrl = clean(image.sourceUrl);
  const sourcePageUrl = clean(image.sourcePageUrl || image.sourcePageURL);
  const sourceDomain = clean(image.sourceDomain);
  const licenseStatus = clean(image.licenseStatus);
  const candidateStatus = clean(image.candidateStatus);
  const reviewNote = clean(image.reviewNote);
  const imageRole = clean(image.imageRole);

  if (!src) reasons.push('missing_image_src');
  if (!clean(image.alt)) reasons.push('missing_image_alt');
  if (!sourceUrl) reasons.push('missing_source_url');
  if (!sourceDomain) reasons.push('missing_source_domain');
  if (!APPROVED_LICENSE_STATUSES.has(licenseStatus)) reasons.push('license_not_approved');
  if (image.hasWatermark) reasons.push('watermark_detected');
  if (licenseStatus === 'open_beauty_facts_cc_by_sa' || src.includes('/images/products/open-beauty-facts/')) {
    reasons.push('raw_source_product_photo');
  }
  if (width < minDimension && height < minDimension) reasons.push('image_too_small');
  if (qualityScore < minQualityScore) reasons.push('quality_score_too_low');

  return {
    ok: reasons.length === 0,
    reasons,
    normalized: {
      src,
      alt: clean(image.alt),
      width,
      height,
      qualityScore,
      sourceUrl,
      sourcePageUrl,
      sourceDomain,
      licenseStatus,
      candidateStatus,
      reviewNote,
      imageRole,
      imageHash: clean(image.imageHash || image.hash || image.src)
    }
  };
}
