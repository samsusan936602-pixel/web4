import { brand } from './catalog.mjs';

const fallbackUrl = 'https://aurelia-labs.example';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || fallbackUrl).replace(/\/$/, '');

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export function pageTitle(title) {
  return title ? `${title} | ${brand.name}` : `${brand.name} | Clean Clinical Beauty Storefront`;
}

/**
 * @typedef {Object} BaseMetadataInput
 * @property {string=} title
 * @property {string=} description
 * @property {string=} path
 * @property {string=} image
 * @property {string=} type
 */

/**
 * Build consistent page metadata for static storefront routes.
 * @param {BaseMetadataInput} [input]
 */
export function baseMetadata({ title, description, path = '/', image = '/images/hero-clinical.png', type = 'website' } = {}) {
  const resolvedTitle = pageTitle(title);
  const url = absoluteUrl(path);
  return {
    title: resolvedTitle,
    description: description || brand.tagline,
    alternates: { canonical: url },
    openGraph: {
      title: resolvedTitle,
      description: description || brand.tagline,
      url,
      siteName: brand.name,
      type,
      images: [{ url: absoluteUrl(image), width: 1200, height: 630, alt: resolvedTitle }]
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: description || brand.tagline,
      images: [absoluteUrl(image)]
    }
  };
}
