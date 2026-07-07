import { categoryLandings, policies, products } from './catalog.mjs';
import { guides, ingredientGlossary } from './content.mjs';
import { absoluteUrl } from './site.mjs';

export function buildSitemapEntries(lastModified = new Date()) {
  return [
    { url: absoluteUrl('/'), lastModified },
    { url: absoluteUrl('/account'), lastModified },
    { url: absoluteUrl('/checkout'), lastModified },
    { url: absoluteUrl('/orders'), lastModified },
    { url: absoluteUrl('/help'), lastModified },
    { url: absoluteUrl('/contact'), lastModified },
    { url: absoluteUrl('/returns'), lastModified },
    { url: absoluteUrl('/guides'), lastModified },
    { url: absoluteUrl('/ingredients'), lastModified },
    { url: absoluteUrl('/policies'), lastModified },
    ...products.map((product) => ({ url: absoluteUrl(`/products/${product.slug}`), lastModified })),
    ...categoryLandings.map((category) => ({ url: absoluteUrl(`/categories/${category.slug}`), lastModified })),
    ...guides.map((guide) => ({ url: absoluteUrl(`/guides/${guide.slug}`), lastModified })),
    ...ingredientGlossary.map((ingredient) => ({ url: absoluteUrl(`/ingredients/${ingredient.slug}`), lastModified })),
    ...policies.map((policy) => ({ url: absoluteUrl(`/policies/${policy.slug}`), lastModified }))
  ];
}
