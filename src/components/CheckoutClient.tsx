'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { loadStripe, type StripeEmbeddedCheckout } from '@stripe/stripe-js';
import { Check, CreditCard, LockKeyhole, PackageCheck } from 'lucide-react';
import ProductMedia from '@/components/ProductMedia';
import { formatPrice, products } from '@/lib/catalog.mjs';
import { CART_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';
import { calculateCheckoutTotals } from '@/lib/demo-storefront.mjs';

type CheckoutLine = {
  productId: string;
  variantId: string;
  title: string;
  quantity: number;
  unitPrice: number;
};

type SessionStatus = {
  status: string;
  paymentStatus: string;
  customerEmail: string;
  amountTotal: number;
  currency: string;
};

function EmbeddedPayment({ lines }: { lines: CheckoutLine[] }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const configuredKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!configuredKey) {
      setMessage('Secure checkout is being configured. Please try again shortly.');
      return;
    }
    const publishableKey: string = configuredKey;

    let embeddedCheckout: StripeEmbeddedCheckout | undefined;
    let cancelled = false;

    async function mountCheckout() {
      try {
        const stripe = await loadStripe(publishableKey);
        if (!stripe || !mountRef.current || cancelled) throw new Error('Stripe.js could not load.');
        const response = await fetch('/api/stripe/checkout', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) })
        });
        const payload = await response.json();
        if (!response.ok || !payload.clientSecret) throw new Error(payload.error || 'Unable to start secure checkout.');
        if (cancelled) return;
        embeddedCheckout = await stripe.createEmbeddedCheckoutPage({ clientSecret: payload.clientSecret });
        embeddedCheckout.mount(mountRef.current);
      } catch (error) {
        if (!cancelled) setMessage(error instanceof Error ? error.message : 'Unable to start secure checkout.');
      }
    }

    void mountCheckout();
    return () => {
      cancelled = true;
      embeddedCheckout?.destroy();
    };
  }, [lines]);

  return <div className="stripe-checkout-shell" aria-live="polite">{message ? <p className="form-error">{message}</p> : <div ref={mountRef} />}</div>;
}

export default function CheckoutClient() {
  const [lines, setLines] = useState<CheckoutLine[]>([]);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus | null>(null);
  const [statusError, setStatusError] = useState('');
  const sessionId = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('session_id') || '';

  useEffect(() => {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) setLines(saved);
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`)
      .then((response) => response.json().then((payload) => ({ response, payload })))
      .then(({ response, payload }) => {
        if (!response.ok) throw new Error(payload.error || 'Unable to confirm payment.');
        setSessionStatus(payload);
        if (payload.paymentStatus === 'paid') window.localStorage.removeItem(CART_STORAGE_KEY);
      })
      .catch((error) => setStatusError(error instanceof Error ? error.message : 'Unable to confirm payment.'));
  }, [sessionId]);

  const totals = useMemo(() => calculateCheckoutTotals(lines), [lines]);

  if (sessionStatus?.paymentStatus === 'paid') {
    return (
      <section className="checkout-success commerce-panel">
        <span className="contract-label">Order confirmed</span>
        <h1>Thank you — your order is confirmed.</h1>
        <p>A receipt and order confirmation will be sent to {sessionStatus.customerEmail || 'your email address'}.</p>
        <div className="success-number"><Check size={24} /><strong>Payment received</strong></div>
        <div className="checkout-summary-grid">
          <article><span>Total paid</span><strong>{new Intl.NumberFormat('en-US', { style: 'currency', currency: sessionStatus.currency.toUpperCase() }).format(sessionStatus.amountTotal / 100)}</strong></article>
          <article><span>Status</span><strong>Paid</strong></article>
        </div>
        <div className="checkout-actions">
          <a className="primary" href="/#shop">Continue shopping</a>
          <a className="secondary" href="/contact">Contact support</a>
        </div>
      </section>
    );
  }

  if (sessionId && !sessionStatus) {
    return <section className="checkout-success commerce-panel"><h1>Confirming your payment…</h1><p>{statusError || 'Please wait while we confirm the checkout session.'}</p></section>;
  }

  return (
    <section className="checkout-flow">
      <div className="checkout-main commerce-panel">
        <span className="contract-label">Secure checkout</span>
        <h1>Checkout</h1>
        <p>Stripe securely collects your email, United States shipping address, taxes, and payment details.</p>

        {lines.length === 0 ? (
          <div className="checkout-empty">
            <PackageCheck size={26} />
            <strong>Your cart is empty</strong>
            <p>Add a product before continuing to payment.</p>
            <a className="primary" href="/#shop">Shop the edit</a>
          </div>
        ) : (
          <>
            <div className="demo-payment-lock">
              <LockKeyhole size={22} />
              <div><strong>Payment secured by Stripe</strong><p>We accept USD payments and ship only within the United States.</p></div>
            </div>
            <EmbeddedPayment lines={lines} />
          </>
        )}

        <nav className="checkout-support-links" aria-label="Checkout support">
          <a href="mailto:support@makelora.com">support@makelora.com</a>
          <a href="/policies/shipping">Shipping</a>
          <a href="/policies/returns">Returns</a>
          <a href="/policies/privacy">Privacy</a>
        </nav>
      </div>

      <aside className="checkout-sidebar commerce-panel">
        <div className="drawer-head"><div><p>Order summary</p><h2>{totals.itemCount} items</h2></div><CreditCard size={20} /></div>
        <div className="checkout-lines">
          {lines.map((line) => {
            const product = products.find((item) => item.id === line.productId);
            return <div className="checkout-line" key={line.variantId}>
              {product ? <ProductMedia src={product.image} alt={line.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" /> : null}
              <span><strong>{line.title}</strong><em>Qty {line.quantity}</em></span><b>{formatPrice(line.unitPrice * line.quantity)}</b>
            </div>;
          })}
        </div>
        {lines.length ? <div className="total-table">
          <div><span>Subtotal</span><strong>{formatPrice(totals.subtotal)}</strong></div>
          <div><span>Standard shipping</span><strong>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</strong></div>
          <div><span>Tax</span><strong>Calculated by Stripe</strong></div>
          <div><span>Final total</span><strong>Shown in secure checkout</strong></div>
        </div> : null}
      </aside>
    </section>
  );
}
