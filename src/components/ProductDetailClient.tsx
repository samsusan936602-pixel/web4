'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, FlaskConical, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import ProductMedia from '@/components/ProductMedia';
import { brand, buildCartLine, formatPrice, products } from '@/lib/catalog.mjs';
import { CART_STORAGE_KEY, mergeCartLine } from '@/lib/storefront-commerce.mjs';
import { buildRoutineSet, getPairsWellWith, getRecentlyViewedProducts } from '@/lib/demo-storefront.mjs';

type Product = typeof products[number];

function selectedOptionLabel(selectedOptions: Record<string, string> = {}) {
  return Object.values(selectedOptions)[0] || 'Option';
}

function routineStepForCategory(category: string) {
  const steps: Record<string, string> = {
    Cleansers: 'Cleanse',
    Serums: 'Layer',
    Moisturizers: 'Moisturize',
    'Body Care': 'Body care',
    'Scalp Care': 'Scalp care',
    Deodorant: 'Finish'
  };
  return steps[category] || 'Routine step';
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const [activeImage, setActiveImage] = useState(0);
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState('');
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const selectedVariant = useMemo(() => product.variants.find((variant) => variant.id === variantId) || product.variants[0], [product, variantId]);
  const displayGallery = useMemo(() => {
    const media = [product.primaryImage, product.labelImage, ...product.gallery].filter(Boolean);
    return media.filter((image, index, gallery) => gallery.findIndex((item) => item.src === image.src) === index);
  }, [product.gallery, product.labelImage, product.primaryImage]);
  const activeGallery = displayGallery[Math.min(activeImage, displayGallery.length - 1)] || displayGallery[0] || product.gallery[0];
  const selectionReason = product.benefitClaims[0]?.copy || `${product.format} selected for its ${product.scent.toLowerCase()} profile, ${product.size} size, and routine fit.`;
  const supportingClaims = product.benefitClaims.filter((claim) => claim.copy && claim.copy !== selectionReason);
  const pairsWellWith = useMemo<Product[]>(() => getPairsWellWith(product, products, 3) as Product[], [product]);
  const routineSet = useMemo<Product[]>(() => buildRoutineSet(product, products) as Product[], [product]);
  const recentlyViewed = useMemo<Product[]>(() => getRecentlyViewedProducts(recentSlugs.filter((slug) => slug !== product.slug), products, 3) as Product[], [recentSlugs, product.slug]);

  useEffect(() => {
    const key = 'aurelia-labs-recently-viewed-v1';
    const saved = JSON.parse(window.localStorage.getItem(key) || '[]');
    const next = [product.slug, ...(Array.isArray(saved) ? saved.filter((slug) => slug !== product.slug) : [])].slice(0, 6);
    window.localStorage.setItem(key, JSON.stringify(next));
    setRecentSlugs(next);
  }, [product.slug]);

  function persistCartLine(item: Product, selectedId = item.variants[0].id, lineQuantity = 1) {
    const line = buildCartLine(item, selectedId, lineQuantity);
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    const next = mergeCartLine(Array.isArray(saved) ? saved : [], line);
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  }

  function addToCart() {
    persistCartLine(product, selectedVariant.id, quantity);
    setAdded(`${quantity} ${product.title} added to cart.`);
  }

  function addProductStep(item: Product) {
    persistCartLine(item);
    setAdded(`${item.title} added to cart.`);
  }

  function addCompleteRoutine() {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    const next = routineSet.reduce((lines, item) => mergeCartLine(lines, buildCartLine(item, item.variants[0].id, 1)), Array.isArray(saved) ? saved : []);
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    setAdded('Complete routine added to cart.');
  }

  return (
    <main className="detail-page">
      <section className="pdp-main-grid pdp-dossier">
        <div className="pdp-gallery">
          <div className="pdp-gallery-label">
            <span>{product.category}</span>
            <strong>{product.batchTraceability.pao}</strong>
          </div>
          <ProductMedia
            src={activeGallery.src}
            alt={activeGallery.alt}
            imagePosition={activeGallery.imagePosition}
            backgroundSize={activeGallery.backgroundSize}
            className="pdp-gallery-main"
          />
          <div className="pdp-thumbs" aria-label="Product gallery">
            {displayGallery.map((image, index) => (
              <button
                type="button"
                key={image.alt}
                className={index === activeImage ? 'active' : ''}
                onClick={() => setActiveImage(index)}
                aria-label={`Show ${image.alt}`}
              >
                <ProductMedia src={image.src} alt={image.alt} imagePosition={image.imagePosition} backgroundSize={image.backgroundSize} className="pdp-thumb-media" />
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-info purchase-dossier">
          <a className="back-link" href="/#shop">Shop the edit <ChevronRight size={15} /></a>
          <div className="dossier-kicker">
            <span>{product.vendor || product.category}</span>
            <span>{product.format}</span>
          </div>
          <h1>{product.title}</h1>
          <p>{product.description}</p>
          <div className="pdp-price-row">
            <div className="pdp-price-stack">
              <strong>{formatPrice(selectedVariant.price)}</strong>
              {selectedVariant.compareAtPrice > selectedVariant.price
                ? <del>{formatPrice(selectedVariant.compareAtPrice)}</del>
                : null}
            </div>
            <span>{selectedOptionLabel(selectedVariant.selectedOptions)} / {product.size}</span>
          </div>
          <dl className="pdp-buying-notes" aria-label="Product buying details">
            <div><dt>Brand</dt><dd>{product.vendor || `${brand.name} edit`}</dd></div>
            <div><dt>Size</dt><dd>{product.size}</dd></div>
            <div><dt>Format</dt><dd>{product.format}</dd></div>
            <div><dt>Scent</dt><dd>{product.scent}</dd></div>
            <div><dt>Routine step</dt><dd>{routineStepForCategory(product.category)}</dd></div>
            <div><dt>PAO</dt><dd>{product.batchTraceability.pao}</dd></div>
            <div><dt>Why it is in the edit</dt><dd>{selectionReason}</dd></div>
          </dl>
          <div className="pdp-badges">
            {product.badges.map((badge) => <span key={badge}>{badge}</span>)}
          </div>

          <fieldset className="variant-picker">
            <legend>{product.options[0]?.name || 'Size'}</legend>
            {product.variants.map((variant) => (
              <button
                type="button"
                key={variant.id}
                className={variant.id === variantId ? 'active' : ''}
                onClick={() => setVariantId(variant.id)}
              >
                <span>{selectedOptionLabel(variant.selectedOptions)}</span>
                <strong>{formatPrice(variant.price)}</strong>
              </button>
            ))}
          </fieldset>

          <div className="quantity-picker" aria-label="Quantity">
            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15} /></button>
            <output>{quantity}</output>
            <button type="button" onClick={() => setQuantity((value) => Math.min(9, value + 1))} aria-label="Increase quantity"><Plus size={15} /></button>
          </div>

          <button type="button" className="primary pdp-add-button" onClick={addToCart}>
            <ShoppingBag size={18} />
            Add {quantity} to cart / {formatPrice(selectedVariant.price * quantity)}
          </button>
          {added ? <p className="form-success">{added}</p> : null}
        </div>
      </section>

      <section className="pdp-detail-stack" aria-label={`${product.title} product details`}>
        <div className="pdp-section-heading">
          <span>Product notes</span>
          <h2>Details for comparison, kept tidy.</h2>
          <p>Selection notes, INCI, directions, warnings, and batch signals are grouped here so the buy box stays focused.</p>
        </div>
        <div className="pdp-detail-grid">
          <article className="pdp-detail-card pdp-detail-card-wide">
            <span>Why it is in the edit</span>
            <h3>Why it is in the edit</h3>
            <p>{selectionReason}</p>
            {supportingClaims.length ? (
              <div className="evidence-list pdp-claim-list">
                {supportingClaims.map((claim) => (
                  <p key={claim.copy}>{claim.copy}</p>
                ))}
              </div>
            ) : null}
          </article>

          <article className="pdp-detail-card">
            <span>Directions</span>
            <h3>How to use</h3>
            <p>{product.usageDirections}</p>
          </article>

          <article className="pdp-detail-card">
            <span>Warnings</span>
            <div className="pdp-card-title">
              <ShieldCheck size={18} />
              <h3>Before use</h3>
            </div>
            <ul>{product.warnings.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>

          <article className="pdp-detail-card pdp-detail-card-wide">
            <span>Ingredient snapshot</span>
            <h3>Full INCI</h3>
            <div className="inci-list">
              {product.inci.map((item) => <span key={item}>{item}</span>)}
            </div>
          </article>

          <article className="pdp-detail-card">
            <span>Formula</span>
            <div className="pdp-card-title">
              <FlaskConical size={18} />
              <h3>{product.format}</h3>
            </div>
            <p>{product.scent} / {product.size}</p>
            <dl className="pdp-compact-list">
              {product.ingredients.map((ingredient) => (
                <div key={`${ingredient.name}-${ingredient.inci}`}>
                  <dt>{ingredient.purpose}</dt>
                  <dd>{ingredient.name} / {ingredient.inci}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="pdp-detail-card">
            <span>Storefront signals</span>
            <h3>Specs</h3>
            <dl className="pdp-compact-list">
              <div><dt>SKU</dt><dd>{selectedVariant.sku}</dd></div>
              {Object.entries(product.specs).map(([name, value]) => (
                <div key={name}>
                  <dt>{name.replace(/([A-Z])/g, ' $1')}</dt>
                  <dd>{String(value)}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="pdp-detail-card">
            <span>Allergen and batch</span>
            <h3>Batch traceability</h3>
            <p>{product.allergens.join(', ')} Review the full INCI before use if sensitivities are known.</p>
            <dl className="pdp-compact-list">
              <div><dt>Made for</dt><dd>{product.batchTraceability.madeFor}</dd></div>
              <div><dt>PAO</dt><dd>{product.batchTraceability.pao}</dd></div>
              <div><dt>Lot code</dt><dd>{product.batchTraceability.lotCodeRequired ? 'Required for support intake' : 'Optional for support intake'}</dd></div>
            </dl>
          </article>
        </div>
      </section>

      <section className="label-reference-panel" aria-label={`${product.title} studio label card`}>
        <div>
          <span>Studio label card</span>
          <h2>Product details, kept secondary.</h2>
          <p>The main shopping image stays polished and consistent. This static label card summarizes ingredient and routine details for comparison before checkout.</p>
        </div>
        <ProductMedia
          src={product.labelImage.src}
          alt={product.labelImage.alt}
          imagePosition={product.labelImage.imagePosition}
          backgroundSize={product.labelImage.backgroundSize}
          className="label-reference-media"
        />
      </section>

      <section className="routine-builder pairs-section">
        <div>
          <h2>Pairs well with</h2>
          <p>Selected by category, routine step, scent, and skin-feel signals.</p>
        </div>
        <div className="routine-grid">
          {pairsWellWith.map((item) => (
            <article key={item.id}>
              <ProductMedia src={item.image} alt={item.title} imagePosition={item.imagePosition} backgroundSize={item.imageSize} className="thumb-media" />
              <span><strong>{item.title}</strong><em>{item.category} / {formatPrice(item.price)}</em></span>
              <div>
                <a href={`/products/${item.slug}`}>View</a>
                <button type="button" onClick={() => addProductStep(item)}>Add</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="routine-builder complete-routine-section">
        <div>
          <h2>Complete the routine</h2>
          <p>Selected by category, routine step, scent, and skin-feel signals.</p>
        </div>
        <div className="routine-grid complete-routine-grid">
          {routineSet.map((item, index) => (
            <article key={item.id}>
              <span>{index === 0 ? 'Cleanse' : index === 1 ? 'Layer' : 'Moisturize'}</span>
              <ProductMedia src={item.image} alt={item.title} imagePosition={item.imagePosition} backgroundSize={item.imageSize} className="thumb-media" />
              <strong>{item.title}</strong>
              <em>{item.category} / {formatPrice(item.price)}</em>
              <button type="button" onClick={() => addProductStep(item)}>Add step</button>
            </article>
          ))}
        </div>
        <button type="button" className="primary routine-set-button" onClick={addCompleteRoutine}>Add complete routine</button>
      </section>

      {recentlyViewed.length ? (
        <section className="routine-builder recently-viewed">
          <div>
            <h2>Recently viewed</h2>
            <p>Stored locally on this device.</p>
          </div>
          <div className="routine-grid">
            {recentlyViewed.map((item) => (
              <a href={`/products/${item.slug}`} key={item.id}>
                <ProductMedia src={item.image} alt={item.title} imagePosition={item.imagePosition} backgroundSize={item.imageSize} className="thumb-media" />
                <span><strong>{item.title}</strong><em>{formatPrice(item.price)}</em></span>
              </a>
            ))}
          </div>
        </section>
      ) : null}
      <div className="pdp-sticky-bar" aria-label="Sticky add to cart">
        <span><strong>{product.title}</strong><em>{formatPrice(selectedVariant.price)} / {selectedOptionLabel(selectedVariant.selectedOptions)}</em></span>
        <div className="quantity-mini">
          <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease sticky quantity"><Minus size={14} /></button>
          <output>{quantity}</output>
          <button type="button" onClick={() => setQuantity((value) => Math.min(9, value + 1))} aria-label="Increase sticky quantity"><Plus size={14} /></button>
        </div>
        <button type="button" className="primary" onClick={addToCart}><ShoppingBag size={16} /> Add</button>
        {added ? <em className="sticky-status">{added}</em> : null}
      </div>
    </main>
  );
}
