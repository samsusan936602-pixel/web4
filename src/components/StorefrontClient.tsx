'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Gift,
  Heart,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  Trash2,
  UserRound,
  X
} from 'lucide-react';
import ProductMedia from '@/components/ProductMedia';
import {
  brand,
  buildCartLine,
  categoryLandings,
  categoryPath,
  formatPrice,
  products,
  slugify
} from '@/lib/catalog.mjs';
import {
  CART_STORAGE_KEY,
  PRIVACY_STORAGE_KEY,
  RECENT_SEARCHES_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  buildNewsletterPayload,
  filterProducts,
  getSearchFallbackProducts,
  mergeCartLine,
  normalizePrivacyConsent,
  parseFilterState,
  searchProducts,
  serializeFilterState,
  validateNewsletterPayload
} from '@/lib/storefront-commerce.mjs';
import { buildRoutineSet, calculateCheckoutTotals, getCartRoutineSuggestion, getRecommendedProducts } from '@/lib/demo-storefront.mjs';
import { guides, ingredientGlossary } from '@/lib/content.mjs';

const freeShippingThreshold = 75;
const skinTypeFilters = ['normal', 'dry', 'oily', 'combination', 'sensitive', 'all skin types'];
const concernFilters = ['daily buildup', 'hydration feel', 'radiance look', 'dry feel', 'softness', 'comfort', 'fresh feel', 'lightweight finish', 'low residue'];
const formatFilters = ['Cleanser', 'Serum', 'Cream', 'Lotion', 'Oil', 'Scalp care', 'Deodorant', 'Stick'];
const scentFilters = ['Fragrance-free', 'Light fragrance'];
const catalogPrices = products.map((product) => product.price);
const priceBounds = { min: Math.min(...catalogPrices), max: Math.max(...catalogPrices) };
const sortOptions = [
  { slug: 'featured', label: 'Featured' },
  { slug: 'best-match', label: 'Best match' },
  { slug: 'price-asc', label: 'Price low to high' },
  { slug: 'price-desc', label: 'Price high to low' },
  { slug: 'routine-order', label: 'Routine order' }
];

type CartLine = ReturnType<typeof buildCartLine>;
type Product = typeof products[number];
type FilterState = ReturnType<typeof parseFilterState>;
type ConsentState = ReturnType<typeof normalizePrivacyConsent>;

function selectedOptionLabel(selectedOptions: Record<string, string> = {}) {
  return Object.values(selectedOptions)[0] || 'Option';
}

function ProductCard({ product, saved, onAdd, onToggleWishlist }: {
  product: Product;
  saved: boolean;
  onAdd: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
}) {
  const primarySize = selectedOptionLabel(product.variants[0]?.selectedOptions) || product.options[0]?.values[0] || product.size;

  return (
    <article className="product-card formula-sheet">
      <a className="formula-image-link" href={`/products/${product.slug}`} aria-label={`View ${product.title}`}>
        <ProductMedia
          src={product.image}
          alt={product.title}
          imagePosition={product.imagePosition}
          backgroundSize={product.imageSize}
          className="card-media"
        />
      </a>
      <div className="sheet-kicker" aria-label={`${product.title} product edit notes`}>
        <span>{product.category}</span>
        <span>{primarySize}</span>
      </div>
      <div className="product-meta">
        <div>
          <h3>{product.title}</h3>
          <p>{product.description}</p>
        </div>
        <strong>{formatPrice(product.price)}</strong>
      </div>
      <div className="formula-evidence">
        <span>Finish</span>
        <strong>{product.format} / {product.scent}</strong>
      </div>
      <div className="formula-row" aria-label={`${product.title} product notes`}>
        {product.badges.slice(0, 2).map((badge) => (
          <span key={badge}>{badge}</span>
        ))}
      </div>
      <div className="card-actions">
        <button type="button" onClick={() => onAdd(product)}>
          Add to cart
        </button>
        <button
          type="button"
          className={`icon-button wishlist ${saved ? 'active' : ''}`}
          aria-label={`${saved ? 'Remove saved' : 'Save'} ${product.title}`}
          aria-pressed={saved}
          onClick={() => onToggleWishlist(product)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </article>
  );
}

function SearchOverlay({ open, query, results, recent, onChange, onClose, onSubmit, onRecent }: {
  open: boolean;
  query: string;
  results: Product[];
  recent: string[];
  onChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (value: string) => void;
  onRecent: (value: string) => void;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const needle = query.trim().toLowerCase();
  const categoryMatches = needle ? categoryLandings.filter((category) => [category.label, category.summary].join(' ').toLowerCase().includes(needle)).slice(0, 3) : [];
  const materialMatches = needle ? [...new Set(products.flatMap((product) => [
    product.format,
    product.scent,
    product.size,
    ...product.concern,
    ...product.inci
  ]).filter((item) => item.toLowerCase().includes(needle)))].slice(0, 5) : [];
  const emptyRecommendations = getSearchFallbackProducts(query, products, 3);

  return (
    <section className="search-overlay" role="dialog" aria-modal="true" aria-label="Search Aurelia Labs">
      <div className="search-panel">
        <div className="drawer-head">
          <div>
            <p>Search</p>
            <h2>Find a formula</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close search">
            <X size={18} />
          </button>
        </div>
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(query);
          }}
        >
          <Search size={19} />
          <input value={query} onChange={(event) => onChange(event.target.value)} placeholder="Search cleanser, serum, fragrance-free, hydration..." aria-label="Search products" />
          <button type="submit">Search</button>
        </form>
        {query.trim() ? (
          <div className="search-results" aria-live="polite">
            {results.length === 0 ? (
              <div className="empty-state">
                <strong>No formulas found</strong>
                <span>Try cleanser, serum, body lotion, scalp, or fragrance-free.</span>
                <div className="empty-recommendations">
                  {emptyRecommendations.map((product) => (
                    <a href={`/products/${product.slug}`} key={product.id} onClick={() => onSubmit(query)}>
                      {product.title}
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="predictive-section">
                  <span>Products</span>
                  {results.slice(0, 6).map((product) => (
                    <a href={`/products/${product.slug}`} className="search-result" key={product.id} onClick={() => onSubmit(query)}>
                      <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                      <span>
                        <strong>{product.title}</strong>
                        <em>{product.category} / {product.format}</em>
                      </span>
                      <b>{formatPrice(product.price)}</b>
                    </a>
                  ))}
                </div>
                {categoryMatches.length ? (
                  <div className="predictive-pills">
                    <span>Categories</span>
                    {categoryMatches.map((category) => <a key={category.slug} href={categoryPath(category.slug)} onClick={() => onSubmit(query)}>{category.label}</a>)}
                  </div>
                ) : null}
                {materialMatches.length ? (
                  <div className="predictive-pills">
                    <span>Formula signals</span>
                    {materialMatches.map((material) => <button type="button" key={material} onClick={() => onChange(material)}>{material}</button>)}
                  </div>
                ) : null}
              </>
            )}
          </div>
        ) : (
          <div className="recent-searches">
            <span>Recent searches</span>
            {recent.length === 0 ? <p>No recent searches yet.</p> : recent.map((item) => (
              <button type="button" key={item} onClick={() => onRecent(item)}>{item}</button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FilterDrawer({ open, state, draftCount, onClose, onChange, onApply, onClear }: {
  open: boolean;
  state: FilterState;
  draftCount: number;
  onClose: () => void;
  onChange: (state: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
}) {
  if (!open) return null;

  return (
    <aside className="filter-drawer" role="dialog" aria-modal="true" aria-label="Filter products">
      <div className="drawer-head">
        <div>
          <p>Filter</p>
          <h2>Refine formulas</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close filters">
          <X size={18} />
        </button>
      </div>
      <div className="filter-group">
        <span>Category</span>
        <div className="choice-grid">
          {categoryLandings.map((category) => (
            <button
              type="button"
              key={category.slug}
              className={state.category === category.slug ? 'active' : ''}
              onClick={() => onChange({ ...state, category: state.category === category.slug ? '' : category.slug })}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <span>Skin type</span>
        <div className="choice-grid">
          {skinTypeFilters.map((item) => {
            const slug = slugify(item);
            return (
              <button
                type="button"
                key={item}
                className={state.skinType === slug ? 'active' : ''}
                onClick={() => onChange({ ...state, skinType: state.skinType === slug ? '' : slug })}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>
      <div className="filter-group">
        <span>Concern</span>
        <div className="choice-grid">
          {concernFilters.map((item) => (
            <button
              type="button"
              key={item}
              className={state.concern === slugify(item) ? 'active' : ''}
              onClick={() => onChange({ ...state, concern: state.concern === slugify(item) ? '' : slugify(item) })}
            >
              {item.replace(/-/g, ' ')}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <span>Format</span>
        <div className="choice-grid">
          {formatFilters.map((item) => (
            <button
              type="button"
              key={item}
              className={state.format === slugify(item) ? 'active' : ''}
              onClick={() => onChange({ ...state, format: state.format === slugify(item) ? '' : slugify(item) })}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <span>Scent</span>
        <div className="choice-grid">
          {scentFilters.map((item) => (
            <button
              type="button"
              key={item}
              className={state.scent === slugify(item) ? 'active' : ''}
              onClick={() => onChange({ ...state, scent: state.scent === slugify(item) ? '' : slugify(item) })}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group compact-filter-grid">
        <label>
          <span>Min price</span>
          <input type="number" min={priceBounds.min} max={priceBounds.max} value={state.priceMin || ''} onChange={(event) => onChange({ ...state, priceMin: event.target.value ? Number(event.target.value) : '' })} />
        </label>
        <label>
          <span>Max price</span>
          <input type="number" min={priceBounds.min} max={priceBounds.max} value={state.priceMax || ''} onChange={(event) => onChange({ ...state, priceMax: event.target.value ? Number(event.target.value) : '' })} />
        </label>
      </div>
      <label className="checkbox-row filter-checkbox"><input type="checkbox" checked={Boolean(state.fragranceFree)} onChange={(event) => onChange({ ...state, fragranceFree: event.target.checked })} /> Fragrance-free only</label>
      <label className="sort-field">
        <span>Sort</span>
        <select value={state.sort} onChange={(event) => onChange({ ...state, sort: event.target.value })}>
          {sortOptions.map((option) => <option key={option.slug} value={option.slug}>{option.label}</option>)}
        </select>
      </label>
      <div className="drawer-actions">
        <button type="button" onClick={onClear}>Clear</button>
        <button type="button" className="primary" onClick={onApply}>Show {draftCount} formulas</button>
      </div>
    </aside>
  );
}

function CartDrawer({ open, lines, onClose, onRemove, onUpdate, onAddProduct }: {
  open: boolean;
  lines: CartLine[];
  onClose: () => void;
  onRemove: (variantId: string) => void;
  onUpdate: (variantId: string, quantity: number) => void;
  onAddProduct: (product: Product) => void;
}) {
  const [promoCode, setPromoCode] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const [cartState, setCartState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const totals = calculateCheckoutTotals(lines, { promoCode, region: zipCode.startsWith('9') ? 'CA' : '' });
  const emptyRecommendations = getRecommendedProducts(products[0], products, 3);
  const routineSuggestion = getCartRoutineSuggestion(lines, products) as { step: string; product: Product; message: string } | null;

  function applyPromo() {
    setCartState('loading');
    window.setTimeout(() => {
      if (promoCode.trim().toUpperCase() === 'AURELIA10') {
        setCartState('success');
        setCartMessage('AURELIA10 discount applied.');
        return;
      }
      setCartState('error');
      setCartMessage('Use AURELIA10 to check this discount.');
    }, 260);
  }

  return (
    <aside className={`cart-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer-head">
        <div>
            <p>Cart</p>
          <h2>Your routine</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close cart">
          <X size={18} />
        </button>
      </div>
      <div className="shipping-progress">
        <span>{remaining > 0 ? `${formatPrice(remaining)} until the free-shipping threshold` : 'Free-shipping threshold reached'}</span>
        <div><i style={{ width: `${progress}%` }} /></div>
      </div>
      <div className="cart-tools">
        <label><Gift size={16} /><input value={promoCode} onChange={(event) => setPromoCode(event.target.value.toUpperCase())} placeholder="Promo code" /></label>
        <label><Truck size={16} /><input value={zipCode} onChange={(event) => setZipCode(event.target.value)} placeholder="ZIP estimate" /></label>
        <button type="button" onClick={applyPromo} disabled={cartState === 'loading'}>{cartState === 'loading' ? 'Checking' : 'Apply'}</button>
      </div>
      {cartMessage ? <p className={cartState === 'error' ? 'form-error' : 'form-success'}>{cartMessage}</p> : null}
      <div className="cart-lines">
        {lines.length === 0 ? (
          <div className="empty-cart-panel">
            <p className="empty-cart">Your cart is ready for a first formula.</p>
            <strong>Start with a balanced routine</strong>
            {emptyRecommendations.map((product) => (
              <a href={`/products/${product.slug}`} key={product.id}>
                <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                <span>{product.title}</span>
                <strong>{formatPrice(product.price)}</strong>
              </a>
            ))}
          </div>
        ) : lines.map((line) => {
          const product = products.find((item) => item.id === line.productId);
          return (
            <div className="cart-line" key={line.variantId}>
              {product ? <ProductMedia src={product.image} alt={line.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" /> : null}
              <div>
                <strong>{line.title}</strong>
                <span>{Object.entries(line.selectedOptions).map(([name, value]) => `${name}: ${value}`).join(' / ')}</span>
                <span>{formatPrice(line.unitPrice)}</span>
                <div className="quantity-mini">
                  <button type="button" onClick={() => onUpdate(line.variantId, line.quantity - 1)} aria-label={`Decrease ${line.title}`}><Minus size={14} /></button>
                  <output>{line.quantity}</output>
                  <button type="button" onClick={() => onUpdate(line.variantId, line.quantity + 1)} aria-label={`Increase ${line.title}`}><Plus size={14} /></button>
                </div>
              </div>
              <button type="button" className="remove-line" onClick={() => onRemove(line.variantId)} aria-label={`Remove ${line.title}`}>
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>
      {routineSuggestion ? (
        <div className="cart-routine-suggestion">
          <span>Suggested next step</span>
          <strong>{routineSuggestion.step}</strong>
          <a href={`/products/${routineSuggestion.product.slug}`}>{routineSuggestion.product.title}</a>
          <p>{routineSuggestion.message}</p>
          <button type="button" onClick={() => onAddProduct(routineSuggestion.product)}>Add routine step</button>
        </div>
      ) : null}
      <div className="cart-total">
        <span>Estimated total</span>
        <strong>{formatPrice(totals.total)}</strong>
      </div>
      <div className="mini-total-table">
        <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        <div><span>Discount</span><strong>-{formatPrice(totals.discount)}</strong></div>
        <div><span>Shipping</span><strong>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</strong></div>
        <div><span>Tax estimate</span><strong>{formatPrice(totals.tax)}</strong></div>
      </div>
      <a href="/checkout" className="primary wide">Continue to checkout</a>
      <p className="cart-note">Static checkout collects no payment and creates no real order.</p>
    </aside>
  );
}

function PrivacyBanner({ consent, onSave }: { consent: ConsentState | null; onSave: (next: ConsentState) => void }) {
  const [draft, setDraft] = useState<ConsentState>(() => normalizePrivacyConsent({ analytics: true, marketing: false, preferences: true }));
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const globalPrivacyControl = Boolean((navigator as any).globalPrivacyControl);
    setDraft((current) => normalizePrivacyConsent(current, { globalPrivacyControl }));
  }, []);

  function save(next: Partial<ConsentState>) {
    const globalPrivacyControl = Boolean((navigator as any).globalPrivacyControl);
    onSave(normalizePrivacyConsent(next, { globalPrivacyControl }));
  }

  if (consent) return null;
  return (
    <aside className={`privacy-banner ${expanded ? 'expanded' : ''}`} aria-label="Privacy choices">
      <div>
        <strong>Privacy choices</strong>
        <p>Manage analytics, marketing, and preference choices for this device. Browser privacy signals are honored where available.</p>
      </div>
      <label><input type="checkbox" checked={draft.analytics} onChange={(event) => setDraft(normalizePrivacyConsent({ ...draft, analytics: event.target.checked }))} /> Analytics</label>
      <label><input type="checkbox" checked={draft.marketing} disabled={draft.gpcSignal} onChange={(event) => setDraft(normalizePrivacyConsent({ ...draft, marketing: event.target.checked }))} /> Marketing</label>
      {expanded ? (
        <>
          <label><input type="checkbox" checked={draft.preferences} onChange={(event) => setDraft(normalizePrivacyConsent({ ...draft, preferences: event.target.checked }))} /> Preferences</label>
          <label><input type="checkbox" checked={draft.saleOptOut} disabled={draft.gpcSignal} onChange={(event) => setDraft(normalizePrivacyConsent({ ...draft, saleOptOut: event.target.checked }))} /> Do not sell/share</label>
          <label><input type="checkbox" checked={draft.gpcSignal} onChange={(event) => setDraft(normalizePrivacyConsent({ ...draft, gpcSignal: event.target.checked }))} /> Global Privacy Control</label>
          <a href="/policies/cookie-policy">Cookie policy</a>
          <a href="/policies/privacy">Privacy policy</a>
        </>
      ) : null}
      <button type="button" className="secondary mini-choice" onClick={() => setExpanded((value) => !value)}>{expanded ? 'Less' : 'Manage choices'}</button>
      <button type="button" onClick={() => save({ analytics: false, marketing: false, preferences: false, saleOptOut: true })}>Essential only</button>
      <button type="button" onClick={() => save(draft)}>Accept selected</button>
      <button type="button" onClick={() => save({ analytics: true, marketing: true, preferences: true, saleOptOut: false })}>Accept all</button>
    </aside>
  );
}

export default function StorefrontClient() {
  const [filterState, setFilterState] = useState<FilterState>(() => parseFilterState(new URLSearchParams()));
  const [draftFilterState, setDraftFilterState] = useState<FilterState>(filterState);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerSolid, setHeaderSolid] = useState(false);
  const [heroPaused, setHeroPaused] = useState(false);
  const [protocolPlaying, setProtocolPlaying] = useState(true);
  const [protocolIndex, setProtocolIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [routineSkinType, setRoutineSkinType] = useState('normal');
  const [routineConcern, setRoutineConcern] = useState('daily-buildup');
  const [newsletter, setNewsletter] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [consent, setConsent] = useState<ConsentState | null>(null);

  const filteredProducts = useMemo(() => filterProducts(filterState), [filterState]);
  const draftCount = useMemo(() => filterProducts(draftFilterState).length, [draftFilterState]);
  const searchResults = useMemo(() => searchProducts(searchQuery), [searchQuery]);
  const protocolProducts = useMemo(() => [products[0], products[1], products[2], products[4]], []);
  const routineSet = useMemo<Product[]>(() => buildRoutineSet({ skinType: routineSkinType, concern: routineConcern }, products) as Product[], [routineSkinType, routineConcern]);

  useEffect(() => {
    try {
      const savedCart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
      const savedWishlist = JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
      const savedRecent = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY) || '[]');
      const savedConsent = JSON.parse(window.localStorage.getItem(PRIVACY_STORAGE_KEY) || 'null');
      if (Array.isArray(savedCart)) setCartLines(savedCart);
      if (Array.isArray(savedWishlist)) setWishlistIds(new Set(savedWishlist));
      if (Array.isArray(savedRecent)) setRecentSearches(savedRecent.slice(0, 5));
      if (savedConsent) setConsent(normalizePrivacyConsent(savedConsent, { globalPrivacyControl: Boolean((navigator as any).globalPrivacyControl) }));
    } catch {
      setCartLines([]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartLines));
  }, [cartLines]);

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(Array.from(wishlistIds)));
  }, [wishlistIds]);

  useEffect(() => {
    window.localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    if (consent) window.localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(consent));
  }, [consent]);

  useEffect(() => {
    const update = () => setHeaderSolid(window.scrollY > 80);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !protocolPlaying) return undefined;
    const timer = window.setInterval(() => setProtocolIndex((index) => (index + 1) % protocolProducts.length), 3600);
    return () => window.clearInterval(timer);
  }, [protocolPlaying, protocolProducts.length]);

  function persistRecentSearch(value: string) {
    const query = value.trim();
    if (!query) return;
    setRecentSearches((current) => [query, ...current.filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, 5));
  }

  function applyFilterState(state: FilterState) {
    setFilterState(state);
    setDraftFilterState(state);
    const params = serializeFilterState(state);
    window.history.replaceState(null, '', `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`);
  }

  function addProduct(product: Product, variantId = product.variants[0].id) {
    setCartLines((current) => mergeCartLine(current, buildCartLine(product, variantId, 1)));
    setCartOpen(true);
  }

  function addRoutineProducts(items: Product[]) {
    setCartLines((current) => items.reduce((lines, product) => mergeCartLine(lines, buildCartLine(product, product.variants[0].id, 1)), current));
    setCartOpen(true);
  }

  function toggleWishlist(product: Product) {
    setWishlistIds((current) => {
      const next = new Set(current);
      if (next.has(product.id)) next.delete(product.id);
      else next.add(product.id);
      return next;
    });
  }

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateNewsletterPayload(buildNewsletterPayload(newsletter));
    if (!validation.ok) {
      setNewsletterMessage(validation.message);
      return;
    }
    const response = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newsletter })
    });
    const result = await response.json();
    setNewsletterMessage(result.message || 'Signup preview accepted.');
    if (response.ok) setNewsletter('');
  }

  return (
    <>
      <header className={`site-header ${headerSolid || menuOpen || searchOpen || filterOpen || cartOpen ? 'solid' : ''}`}>
        <a className="brand" href="/" aria-label={`${brand.name} home`}>
          {brand.name}
          <Sparkles size={18} />
        </a>
        <nav className={`primary-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary product categories">
          {categoryLandings.map((category) => (
            <a href={categoryPath(category.slug)} key={category.slug}>{category.label}</a>
          ))}
          <a href="/help">Help</a>
          <a href="/contact">Contact</a>
        </nav>
        <div className="header-actions">
          <button type="button" className="ghost-icon" onClick={() => setSearchOpen(true)} aria-label="Search">
            <Search size={19} /><span>Search</span>
          </button>
          <a href="/account" className="ghost-icon" aria-label="Account"><UserRound size={19} /><span>Account</span></a>
          <button type="button" className="bag-button" onClick={() => setCartOpen(true)} aria-label="Open cart">
            <ShoppingBag size={19} /><span>{cartLines.reduce((sum, line) => sum + line.quantity, 0)}</span>
          </button>
          <button type="button" className="menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu"><Menu size={20} /></button>
        </div>
      </header>

      <main>
        <section className={`hero formula-hero ${heroPaused ? 'paused' : ''}`} onMouseEnter={() => setHeroPaused(true)} onMouseLeave={() => setHeroPaused(false)}>
          <div className="hero-content formula-hero-copy">
            <h1><span>AURELIA</span><span>LABS</span></h1>
            <p>An edited beauty shop for thoughtful routines: soft textures, transparent labels, and product pages that leave room to breathe.</p>
            <div className="hero-actions">
              <a className="primary" href="#shop">Shop the edit <ChevronRight size={18} /></a>
              <a className="secondary" href="/guides">Read the guides</a>
            </div>
            <div className="hero-ledger" aria-label="Editorial shopping notes">
              <span>150 products</span>
              <span>6 edited categories</span>
              <span>Label details on PDP</span>
            </div>
          </div>

          <div className="specimen-plate" aria-label="Aurelia Labs editorial product display">
            <img className="hero-image" src={products[0].primaryImage.src} alt={`${products[0].title} product package`} />
            <ProductMedia
              src={protocolProducts[protocolIndex].image}
              alt={protocolProducts[protocolIndex].title}
              imagePosition={protocolProducts[protocolIndex].imagePosition}
              backgroundSize={protocolProducts[protocolIndex].imageSize}
              className="specimen-focus"
            />
            <div className="specimen-caption">
              <span>{protocolProducts[protocolIndex].category}</span>
              <strong>{protocolProducts[protocolIndex].title}</strong>
            </div>
          </div>

        <aside className="protocol-card protocol-rail" aria-label="Suggested beauty routine">
          <div className="protocol-head">
              <span>Routine rail</span>
              <button type="button" onClick={() => setProtocolPlaying((value) => !value)}>
                {protocolPlaying ? <Pause size={15} /> : <Play size={15} />}
                {protocolPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
            <div className="protocol-track">
              {protocolProducts.map((product, index) => (
              <button
                type="button"
                key={product.id}
                className={`protocol-line ${index === protocolIndex ? 'active' : ''}`}
                onClick={() => {
                  setProtocolIndex(index);
                  addProduct(product);
                }}
              >
                <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                <span>
                  <strong>{product.title}</strong>
                  <em>{product.category} / {formatPrice(product.price)}</em>
                </span>
                <Plus size={15} />
              </button>
              ))}
            </div>
          </aside>
        </section>

        <section className="compliance-ledger" id="standards">
          <article className="ledger-primary">
            <ShieldCheck size={26} />
            <strong>Edited, not crowded</strong>
            <span>Products are arranged by role, finish, scent preference, and the way they sit in a routine.</span>
          </article>
          <article>
            <FlaskConical size={26} />
            <strong>Label transparency</strong>
            <span>INCI, directions, warnings, size, SKU, and brand details are easy to scan before checkout.</span>
          </article>
          <article>
            <Sparkles size={26} />
            <strong>Cosmetic language</strong>
            <span>Copy stays with feel, finish, softness, freshness, and appearance without stronger outcome promises.</span>
          </article>
          <article>
            <ShoppingBag size={26} />
            <strong>Quiet shopping flow</strong>
            <span>Search, filters, cart, and checkout keep the product in focus from first glance to review.</span>
          </article>
        </section>

        <section className="ingredient-matrix">
          <div className="matrix-copy">
            <h2>The useful details stay close to the product.</h2>
            <p>Each PDP brings together ingredient names, directions, warnings, size, texture, scent, and brand context in one calm reading path.</p>
            <a href="/policies/ingredient-standards">Ingredient standards <ChevronRight size={18} /></a>
          </div>
          <div className="matrix-visual">
            <img src="/images/texture-lab.png" alt="Serum and cream textures on a silver clinical surface" />
          </div>
          <div className="matrix-cells" aria-label="Material matrix preview">
            {products.slice(0, 4).map((product) => (
              <article key={product.id}>
                <span>{product.category}</span>
                <strong>{product.format}</strong>
                <p>{product.scent} / {product.size}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="routine-builder-home" aria-label="Routine builder">
          <div className="routine-builder-copy">
            <h2>Build a simple cosmetic routine.</h2>
            <p>Choose a skin feel and concern signal. The edit assembles cleanser, serum, and moisturizer steps from the current catalog.</p>
          </div>
          <div className="routine-controls">
            <label>
              <span>Skin type</span>
              <select value={routineSkinType} onChange={(event) => setRoutineSkinType(event.target.value)}>
                {skinTypeFilters.map((item) => <option key={item} value={slugify(item)}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>Concern</span>
              <select value={routineConcern} onChange={(event) => setRoutineConcern(event.target.value)}>
                {concernFilters.map((item) => <option key={item} value={slugify(item)}>{item}</option>)}
              </select>
            </label>
          </div>
          <div className="routine-set-grid">
            {routineSet.map((product, index) => (
              <article key={product.id}>
                <span>{index === 0 ? 'Cleanse' : index === 1 ? 'Layer' : 'Seal'}</span>
                <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                <strong>{product.title}</strong>
                <p>{product.category} / {product.format} / {formatPrice(product.price)}</p>
                <button type="button" onClick={() => addProduct(product)}>Add step</button>
              </article>
            ))}
          </div>
          <button type="button" className="primary routine-set-button" onClick={() => addRoutineProducts(routineSet)}>
            Add routine to cart
          </button>
        </section>

        <section className="editorial-preview-band" aria-label="Guides and ingredient glossary">
          <div className="editorial-preview-copy">
            <span>Guide library</span>
            <h2>Read by routine, ingredient, and texture signal.</h2>
            <p>Short buying guides help shoppers compare formula formats, scent choices, INCI signals, and skin-feel language before opening a PDP.</p>
            <div>
              <a className="primary" href="/guides">Browse guides</a>
              <a className="secondary" href="/ingredients">Ingredient glossary</a>
            </div>
          </div>
          <div className="editorial-preview-list">
            {guides.slice(0, 3).map((guide) => (
              <a href={`/guides/${guide.slug}`} key={guide.slug}>
                <span>{guide.kind}</span>
                <strong>{guide.title}</strong>
                <em>{guide.summary}</em>
              </a>
            ))}
          </div>
          <div className="ingredient-preview-list">
            {ingredientGlossary.slice(0, 4).map((ingredient) => (
              <a href={`/ingredients/${ingredient.slug}`} key={ingredient.slug}>
                <strong>{ingredient.name}</strong>
                <span>{ingredient.cosmeticRole}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="shop-section formula-wall" id="shop">
          <div className="section-head">
            <div>
              <h2>The beauty edit.</h2>
              <p>{products.length} selections across six categories, arranged for comparison by texture, scent, size, and routine step.</p>
            </div>
            <button type="button" className="filter-button" onClick={() => {
              setDraftFilterState(filterState);
              setFilterOpen(true);
            }}>
              Filter <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="tabs" role="tablist" aria-label="Shop categories">
            {categoryLandings.map((category) => (
              <button
                type="button"
                key={category.slug}
                role="tab"
                aria-selected={filterState.category === category.slug}
                className={filterState.category === category.slug ? 'active' : ''}
                onClick={() => applyFilterState({ ...filterState, category: category.slug })}
              >
                {category.label}
              </button>
            ))}
          </div>
          <div className="result-summary">
            <span>{filteredProducts.length} products</span>
            <button type="button" onClick={() => applyFilterState(parseFilterState(new URLSearchParams()))}>Reset filters</button>
          </div>
          <div className="active-filter-bar" aria-label="Active filters">
            {filterState.category ? <button type="button" onClick={() => applyFilterState({ ...filterState, category: '' })}>Category: {filterState.category.replace(/-/g, ' ')} <X size={13} /></button> : null}
            {filterState.skinType ? <button type="button" onClick={() => applyFilterState({ ...filterState, skinType: '' })}>Skin type: {filterState.skinType.replace(/-/g, ' ')} <X size={13} /></button> : null}
            {filterState.concern ? <button type="button" onClick={() => applyFilterState({ ...filterState, concern: '' })}>Concern: {filterState.concern.replace(/-/g, ' ')} <X size={13} /></button> : null}
            {filterState.format ? <button type="button" onClick={() => applyFilterState({ ...filterState, format: '' })}>Format: {filterState.format.replace(/-/g, ' ')} <X size={13} /></button> : null}
            {filterState.scent ? <button type="button" onClick={() => applyFilterState({ ...filterState, scent: '' })}>Scent: {filterState.scent.replace(/-/g, ' ')} <X size={13} /></button> : null}
            {filterState.priceMin ? <button type="button" onClick={() => applyFilterState({ ...filterState, priceMin: '' })}>Min: {formatPrice(filterState.priceMin)} <X size={13} /></button> : null}
            {filterState.priceMax ? <button type="button" onClick={() => applyFilterState({ ...filterState, priceMax: '' })}>Max: {formatPrice(filterState.priceMax)} <X size={13} /></button> : null}
            {filterState.fragranceFree ? <button type="button" onClick={() => applyFilterState({ ...filterState, fragranceFree: false })}>Fragrance-free <X size={13} /></button> : null}
          </div>
          <div className="product-grid formula-wall-grid">
            {filteredProducts.length === 0 ? (
              <div className="empty-grid">
                <strong>No products match these filters.</strong>
                <span>Clear one filter or choose another concern.</span>
              </div>
            ) : filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} saved={wishlistIds.has(product.id)} onAdd={addProduct} onToggleWishlist={toggleWishlist} />
            ))}
          </div>
        </section>

        <section className="compliance-panel policy-ledger">
          <div>
            <h2>Policy is part of the interface.</h2>
            <p>Privacy, accessibility, product issue intake, ingredient standards, and support paths stay close without crowding the shopping experience.</p>
          </div>
          <div className="policy-link-grid">
            {['privacy', 'claims-substantiation', 'intellectual-property', 'product-issue-reporting'].map((slug) => (
              <a key={slug} href={`/policies/${slug}`}>{slug.replace(/-/g, ' ')}</a>
            ))}
          </div>
        </section>

        <section className="newsletter formula-newsletter">
          <div>
            <h2>Join the edit.</h2>
            <p>Receive measured product notes, routine guides, and new arrivals from Aurelia Labs. Unsubscribe instructions will be included in every commercial email.</p>
          </div>
          <form onSubmit={subscribe}>
            <input value={newsletter} onChange={(event) => setNewsletter(event.target.value)} placeholder="Email address" aria-label="Email address" />
            <button type="submit">Subscribe</button>
            {newsletterMessage ? <span className="form-message">{newsletterMessage}</span> : null}
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <strong>{brand.name}</strong>
          <p>{brand.tagline}</p>
        </div>
        <div className="footer-cols">
          <div>
            <h3>Shop</h3>
            {categoryLandings.map((category) => <a key={category.slug} href={categoryPath(category.slug)}>{category.label}</a>)}
          </div>
          <div>
            <h3>Support</h3>
            <a href="/help">Help center</a>
            <a href="/contact">Contact</a>
            <a href="/returns">Returns</a>
            <a href="/orders">Order lookup</a>
            {['shipping', 'returns', 'product-issue-reporting'].map((slug) => <a key={slug} href={`/policies/${slug}`}>{slug.replace(/-/g, ' ')}</a>)}
          </div>
          <div>
            <h3>Learn</h3>
            <a href="/guides">Guides</a>
            <a href="/ingredients">Ingredient glossary</a>
            {['ingredient-standards', 'claims-substantiation', 'intellectual-property', 'accessibility'].map((slug) => <a key={slug} href={`/policies/${slug}`}>{slug.replace(/-/g, ' ')}</a>)}
          </div>
          <div>
            <h3>Legal</h3>
            {['privacy', 'terms', 'cookie-policy', 'california-privacy', 'do-not-sell-share', 'prop-65'].map((slug) => <a key={slug} href={`/policies/${slug}`}>{slug.replace(/-/g, ' ')}</a>)}
          </div>
        </div>
        <div className="legal-row">
          <span>Copyright 2026 {brand.name}</span>
          <span>Live payment and fulfillment require final merchant services.</span>
        </div>
      </footer>

      <SearchOverlay
        open={searchOpen}
        query={searchQuery}
        results={searchResults}
        recent={recentSearches}
        onChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onSubmit={persistRecentSearch}
        onRecent={(value) => {
          setSearchQuery(value);
          persistRecentSearch(value);
        }}
      />
      <FilterDrawer
        open={filterOpen}
        state={draftFilterState}
        draftCount={draftCount}
        onClose={() => setFilterOpen(false)}
        onChange={setDraftFilterState}
        onClear={() => setDraftFilterState(parseFilterState(new URLSearchParams()))}
        onApply={() => {
          applyFilterState(draftFilterState);
          setFilterOpen(false);
        }}
      />
      <CartDrawer
        open={cartOpen}
        lines={cartLines}
        onClose={() => setCartOpen(false)}
        onRemove={(variantId) => setCartLines((current) => current.filter((line) => line.variantId !== variantId))}
        onUpdate={(variantId, quantity) => setCartLines((current) => quantity < 1
          ? current.filter((line) => line.variantId !== variantId)
          : current.map((line) => line.variantId === variantId ? { ...line, quantity: Math.min(9, quantity) } : line))}
        onAddProduct={addProduct}
      />
      <PrivacyBanner consent={consent} onSave={setConsent} />
      {cartOpen || searchOpen || filterOpen ? (
        <button type="button" className="scrim" onClick={() => {
          setCartOpen(false);
          setSearchOpen(false);
          setFilterOpen(false);
        }} aria-label="Close overlay" />
      ) : null}
    </>
  );
}
