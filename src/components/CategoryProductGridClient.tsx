'use client';

import { useEffect, useMemo, useState } from 'react';
import { Eye, Plus, ShoppingBag, X } from 'lucide-react';
import ProductMedia from '@/components/ProductMedia';
import { buildCartLine, formatPrice, slugify } from '@/lib/catalog.mjs';
import { getRecommendedProducts } from '@/lib/demo-storefront.mjs';
import { CART_STORAGE_KEY, mergeCartLine, parseFilterState, filterProducts, serializeFilterState } from '@/lib/storefront-commerce.mjs';

type Product = any;
type Category = { slug: string; label: string; summary: string };
type FilterState = ReturnType<typeof parseFilterState>;

const sortOptions = [
  { slug: 'featured', label: 'Featured' },
  { slug: 'best-match', label: 'Best match' },
  { slug: 'price-asc', label: 'Price low to high' },
  { slug: 'price-desc', label: 'Price high to low' },
  { slug: 'routine-order', label: 'Routine order' }
];
const skinTypeFilters = ['normal', 'dry', 'oily', 'combination', 'sensitive', 'all skin types'];
const concernFilters = ['daily buildup', 'hydration feel', 'radiance look', 'dry feel', 'softness', 'comfort', 'fresh feel', 'lightweight finish', 'low residue'];
const scentFilters = ['Fragrance-free', 'Light fragrance'];

export default function CategoryProductGridClient({ category, initialProducts }: { category: Category; initialProducts: Product[] }) {
  const [filterState, setFilterState] = useState(() => parseFilterState(new URLSearchParams(`category=${category.slug}`)));
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [notice, setNotice] = useState('');
  const fallbackRecommendations = useMemo(() => getRecommendedProducts(initialProducts[0], initialProducts, 3), [initialProducts]);
  const formatFilters = useMemo(() => [...new Set(initialProducts.map((product) => product.format))].slice(0, 8), [initialProducts]);

  const products = useMemo(() => {
    return filterProducts({ ...filterState, category: category.slug });
  }, [category.slug, filterState]);

  useEffect(() => {
    const params = serializeFilterState({ ...filterState, category: category.slug });
    window.history.replaceState(null, '', `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`);
  }, [category.slug, filterState]);

  useEffect(() => {
    if (!quickView) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuickView(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickView]);

  function addProduct(product: Product) {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    const next = mergeCartLine(Array.isArray(saved) ? saved : [], buildCartLine(product, product.variants[0].id, 1));
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    setNotice(`${product.title} added to cart.`);
  }

  function updateFilter(next: Partial<FilterState>) {
    setFilterState((current: FilterState) => ({ ...current, ...next, category: category.slug }));
  }

  return (
    <section className="category-shop" id="category-products">
      <div className="category-section-head">
        <div>
          <h2>{products.length} products</h2>
          <p>Quick add, quick view, sorting, and skin-feel filters for the beauty edit.</p>
        </div>
        <label className="sort-field inline-sort">
          <span>Sort</span>
          <select value={filterState.sort} onChange={(event) => updateFilter({ sort: event.target.value })}>
            {sortOptions.map((option) => <option key={option.slug} value={option.slug}>{option.label}</option>)}
          </select>
        </label>
      </div>
      <div className="category-filter-strip" aria-label={`${category.label} filters`}>
        <label>
          <span>Skin type</span>
          <select value={filterState.skinType} onChange={(event) => updateFilter({ skinType: event.target.value })}>
            <option value="">All skin types</option>
            {skinTypeFilters.map((item) => <option key={item} value={slugify(item)}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>Concern</span>
          <select value={filterState.concern} onChange={(event) => updateFilter({ concern: event.target.value })}>
            <option value="">All concerns</option>
            {concernFilters.map((item) => <option key={item} value={slugify(item)}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>Format</span>
          <select value={filterState.format} onChange={(event) => updateFilter({ format: event.target.value })}>
            <option value="">All formats</option>
            {formatFilters.map((item: string) => <option key={item} value={slugify(item)}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>Scent</span>
          <select value={filterState.scent} onChange={(event) => updateFilter({ scent: event.target.value })}>
            <option value="">All scents</option>
            {scentFilters.map((item) => <option key={item} value={slugify(item)}>{item}</option>)}
          </select>
        </label>
        <label className="mini-price-field">
          <span>Max price</span>
          <input type="number" value={filterState.priceMax || ''} onChange={(event) => updateFilter({ priceMax: event.target.value ? Number(event.target.value) : '' })} />
        </label>
        <label className="category-checkbox"><input type="checkbox" checked={Boolean(filterState.fragranceFree)} onChange={(event) => updateFilter({ fragranceFree: event.target.checked })} /> Fragrance-free</label>
        <button type="button" onClick={() => setFilterState(parseFilterState(new URLSearchParams(`category=${category.slug}`)))}>Reset</button>
      </div>
      {notice ? <p className="form-success">{notice}</p> : null}
      <div className="category-product-grid">
        {products.length ? products.map((product: Product) => (
          <article className="category-product-card" key={product.id}>
            <a href={`/products/${product.slug}`}>
              <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="category-product-image" />
            </a>
            <div className="category-product-meta">
              <h2>{product.title}</h2>
              <strong>{formatPrice(product.price)}</strong>
            </div>
            <p>{product.description}</p>
            <div className="category-dots">{product.badges.slice(0, 2).map((badge: string) => <span key={badge}>{badge}</span>)}</div>
            <div className="quick-actions">
              <button type="button" onClick={() => addProduct(product)}><ShoppingBag size={15} /> Quick add</button>
              <button type="button" onClick={() => setQuickView(product)}><Eye size={15} /> Quick view</button>
            </div>
          </article>
        )) : (
          <div className="empty-grid">
          <strong>No products in {category.label} yet.</strong>
            <span>{initialProducts.length ? 'Try another sort order.' : 'Return to the full edit.'}</span>
            <div className="empty-recommendations">
              {fallbackRecommendations.map((product: Product) => (
                <a href={`/products/${product.slug}`} key={product.id}>{product.title}</a>
              ))}
            </div>
          </div>
        )}
      </div>
      {quickView ? (
        <section className="quick-view" role="dialog" aria-modal="true" aria-label={`${quickView.title} quick view`}>
          <div>
            <button type="button" className="icon-button" onClick={() => setQuickView(null)} aria-label="Close quick view"><X size={17} /></button>
            <ProductMedia src={quickView.image} alt={quickView.title} imagePosition={quickView.imagePosition} backgroundSize={quickView.imageSize} className="quick-view-media" />
            <h2>{quickView.title}</h2>
            <p>{quickView.description}</p>
            <div className="category-dots">{quickView.badges.slice(0, 2).map((badge: string) => <span key={badge}>{badge}</span>)}</div>
            <div className="quick-actions">
              <a className="secondary" href={`/products/${quickView.slug}`}>Open PDP</a>
              <button type="button" className="primary" onClick={() => addProduct(quickView)}><Plus size={15} /> Add to cart</button>
            </div>
          </div>
        </section>
      ) : null}
    </section>
  );
}
