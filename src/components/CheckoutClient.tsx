'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, CreditCard, LockKeyhole, Mail, PackageCheck, Truck } from 'lucide-react';
import ProductMedia from '@/components/ProductMedia';
import { formatPrice, products } from '@/lib/catalog.mjs';
import { CART_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';
import {
  DEMO_ORDER_STORAGE_KEY,
  buildDemoOrder,
  calculateCheckoutTotals,
  validateCheckoutContact
} from '@/lib/demo-storefront.mjs';

type CheckoutLine = {
  productId: string;
  variantId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  selectedOptions?: Record<string, string>;
};

type ContactDraft = {
  email: string;
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  region: string;
  postalCode: string;
  promoCode: string;
  delivery: string;
};

const emptyContact: ContactDraft = {
  email: '',
  firstName: '',
  lastName: '',
  address1: '',
  city: '',
  region: 'CA',
  postalCode: '',
  promoCode: '',
  delivery: 'standard'
};

const steps = ['Contact', 'Shipping', 'Delivery', 'Review', 'Confirmation'];
const reviewStepIndex = 3;

export default function CheckoutClient() {
  const [lines, setLines] = useState<CheckoutLine[]>([]);
  const [contact, setContact] = useState<ContactDraft>(emptyContact);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<ReturnType<typeof buildDemoOrder> | null>(null);

  useEffect(() => {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) setLines(saved);
    const savedOrder = JSON.parse(window.localStorage.getItem(DEMO_ORDER_STORAGE_KEY) || 'null');
    if (savedOrder) setOrder(savedOrder);
  }, []);

  const totals = useMemo(() => calculateCheckoutTotals(lines, { promoCode: contact.promoCode, region: contact.region }), [lines, contact.promoCode, contact.region]);

  function updateContact(key: keyof ContactDraft, value: string) {
    setContact((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function nextStep() {
    const validation = validateCheckoutContact(contact);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setStep(0);
      return;
    }
    setErrors({});
    setStep((current) => Math.min(reviewStepIndex, current + 1));
  }

  function placeOrder() {
    const validation = validateCheckoutContact(contact);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setStep(0);
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const orderReview = buildDemoOrder(lines, contact);
      window.localStorage.setItem(DEMO_ORDER_STORAGE_KEY, JSON.stringify(orderReview));
      setOrder(orderReview);
      setLoading(false);
    }, 520);
  }

  if (order) {
    return (
      <section className="checkout-success commerce-panel">
        <span className="contract-label">Order review saved</span>
        <h1>Order received.</h1>
        <p>No payment is collected from this static storefront. Your order review is saved in this browser only.</p>
        <div className="success-number">
          <Check size={24} />
          <strong>{order.orderNumber}</strong>
        </div>
        <div className="checkout-summary-grid">
          <article><span>Email</span><strong>{order.email || 'customer'}</strong></article>
          <article><span>Total</span><strong>{formatPrice(order.totals.total)}</strong></article>
          <article><span>Status</span><strong>Saved in this browser</strong></article>
        </div>
        <div className="checkout-actions">
          <a className="primary" href="/orders">Look up order</a>
          <a className="secondary" href="/account">View account</a>
          <a className="secondary" href="/policies/shipping">Shipping policy</a>
          <a className="secondary" href="/returns">Start return support</a>
          <a className="secondary" href="/contact">Contact support</a>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-flow">
      <div className="checkout-main commerce-panel">
        <span className="contract-label">Checkout</span>
        <h1>Checkout</h1>
        <p>Contact, delivery, review, and confirmation are interactive. Payment is unavailable while this storefront remains static.</p>

        <div className="checkout-steps" aria-label="Checkout steps">
          {steps.map((label, index) => (
            <button
              type="button"
              key={label}
              className={index === step ? 'active' : ''}
              onClick={() => index <= reviewStepIndex && setStep(index)}
              disabled={index === steps.length - 1}
            >
              <span>{index + 1}</span>{label}
            </button>
          ))}
        </div>

        {lines.length === 0 ? (
          <div className="checkout-empty">
            <PackageCheck size={26} />
          <strong>Your cart is ready for a first formula.</strong>
            <p>Add a product before continuing through checkout.</p>
          <a className="primary" href="/#shop">Shop the edit</a>
          </div>
        ) : null}

        <div className="checkout-step-panel">
          {step === 0 ? (
            <div className="checkout-form-grid">
              <label>Email<input value={contact.email} onChange={(event) => updateContact('email', event.target.value)} placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} /></label>
              <label>First name<input value={contact.firstName} onChange={(event) => updateContact('firstName', event.target.value)} placeholder="Ari" aria-invalid={Boolean(errors.firstName)} /></label>
              <label>Last name<input value={contact.lastName} onChange={(event) => updateContact('lastName', event.target.value)} placeholder="Stone" aria-invalid={Boolean(errors.lastName)} /></label>
          <label>Address<input value={contact.address1} onChange={(event) => updateContact('address1', event.target.value)} placeholder="100 Aurelia Way" aria-invalid={Boolean(errors.address1)} /></label>
              <label>City<input value={contact.city} onChange={(event) => updateContact('city', event.target.value)} placeholder="Los Angeles" aria-invalid={Boolean(errors.city)} /></label>
              <label>State<input value={contact.region} onChange={(event) => updateContact('region', event.target.value.toUpperCase())} maxLength={2} aria-invalid={Boolean(errors.region)} /></label>
              <label>ZIP<input value={contact.postalCode} onChange={(event) => updateContact('postalCode', event.target.value)} placeholder="90001" aria-invalid={Boolean(errors.postalCode)} /></label>
              <label>Promo code<input value={contact.promoCode} onChange={(event) => updateContact('promoCode', event.target.value.toUpperCase())} placeholder="AURELIA10" /></label>
              {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="delivery-card">
              <Truck size={24} />
              <div>
                <strong>Shipping address</strong>
                <p>{contact.firstName} {contact.lastName}, {contact.address1}, {contact.city}, {contact.region} {contact.postalCode}</p>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <fieldset className="delivery-options">
              <legend>Delivery method</legend>
              {[
                ['standard', 'Standard', totals.freeShippingQualified ? 'Free' : '$8', '3-6 business days'],
                ['expedited', 'Expedited', '$16', '2-3 business days']
              ].map(([value, label, price, body]) => (
                <label key={value} className={contact.delivery === value ? 'active' : ''}>
                  <input type="radio" checked={contact.delivery === value} onChange={() => updateContact('delivery', value)} />
                  <span><strong>{label}</strong><em>{body}</em></span>
                  <b>{price}</b>
                </label>
              ))}
            </fieldset>
          ) : null}

          {step === 3 ? (
            <div className="review-panel">
              <div className="demo-payment-lock">
                <LockKeyhole size={22} />
                <div>
                  <strong>Payment unavailable on the static storefront</strong>
                  <p>Review the order details below. Live checkout will hand off to secure payment before real orders are enabled.</p>
                </div>
              </div>
              <div className="review-details">
                <article><span>Contact</span><strong>{contact.email}</strong></article>
                <article><span>Ship to</span><strong>{contact.address1}, {contact.city}, {contact.region} {contact.postalCode}</strong></article>
                <article><span>Delivery</span><strong>{contact.delivery === 'expedited' ? 'Expedited' : 'Standard'}</strong></article>
              </div>
            </div>
          ) : null}
        </div>

        <div className="checkout-actions">
          {step > 0 ? <button type="button" className="secondary" onClick={() => setStep((current) => Math.max(0, current - 1))}>Back</button> : null}
          {step < reviewStepIndex ? (
            <button type="button" className="primary" onClick={nextStep} disabled={!lines.length}>Continue <ChevronRight size={16} /></button>
          ) : (
            <button type="button" className="primary" onClick={placeOrder} disabled={!lines.length || loading}>
              {loading ? 'Saving order review...' : 'Save order review'} <CreditCard size={16} />
            </button>
          )}
        </div>
        <nav className="checkout-support-links" aria-label="Checkout support">
          <a href="/orders">Order lookup</a>
          <a href="/policies/shipping">Shipping</a>
          <a href="/policies/returns">Returns</a>
          <a href="/policies/privacy">Privacy</a>
          <a href="/policies/terms">Terms</a>
        </nav>
      </div>

      <aside className="checkout-sidebar commerce-panel">
        <div className="drawer-head">
          <div>
            <p>Order summary</p>
            <h2>{totals.itemCount} items</h2>
          </div>
          <Mail size={20} />
        </div>
        <div className="checkout-lines">
          {lines.length === 0 ? products.slice(0, 2).map((product) => (
            <a href={`/products/${product.slug}`} key={product.id} className="checkout-suggestion">
              <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
              <span><strong>{product.title}</strong><em>{formatPrice(product.price)}</em></span>
            </a>
          )) : lines.map((line) => {
            const product = products.find((item) => item.id === line.productId);
            return (
              <div className="checkout-line" key={line.variantId}>
                {product ? <ProductMedia src={product.image} alt={line.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" /> : null}
                <span><strong>{line.title}</strong><em>Qty {line.quantity}</em></span>
                <b>{formatPrice(line.unitPrice * line.quantity)}</b>
              </div>
            );
          })}
        </div>
        <div className="total-table">
          <div><span>Subtotal</span><strong>{formatPrice(totals.subtotal)}</strong></div>
          <div><span>Discount</span><strong>-{formatPrice(totals.discount)}</strong></div>
          <div><span>Shipping</span><strong>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</strong></div>
          <div><span>Estimated tax</span><strong>{formatPrice(totals.tax)}</strong></div>
          <div><span>Total</span><strong>{formatPrice(totals.total)}</strong></div>
        </div>
      </aside>
    </section>
  );
}
