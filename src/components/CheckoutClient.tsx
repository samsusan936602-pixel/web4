'use client';

import { useEffect, useMemo, useState } from 'react';
import { LockKeyhole, PackageCheck } from 'lucide-react';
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

export default function CheckoutClient() {
  const [lines, setLines] = useState<CheckoutLine[]>([]);

  useEffect(() => {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) setLines(saved);
  }, []);

  const totals = useMemo(() => calculateCheckoutTotals(lines), [lines]);

  return (
    <section className="checkout-flow">
      <div className="checkout-main commerce-panel">
        <span className="contract-label">Checkout</span>
        <h1>Checkout</h1>
        <p>Review your cart and estimated shipping before arranging your order with our support team.</p>

        {lines.length === 0 ? (
          <div className="checkout-empty">
            <PackageCheck size={26} />
            <strong>Your cart is empty</strong>
            <p>Add a product before continuing.</p>
            <a className="primary" href="/#shop">Shop the edit</a>
          </div>
        ) : (
          <div className="checkout-payment-unavailable" role="status">
            <LockKeyhole size={22} />
            <div>
              <strong>Online payments are temporarily paused.</strong>
              <p>Our checkout is being updated. Contact support for help with an order.</p>
              <a className="secondary" href="mailto:support@makelora.com">Contact support</a>
            </div>
          </div>
        )}

        <nav className="checkout-support-links" aria-label="Checkout support">
          <a href="mailto:support@makelora.com">support@makelora.com</a>
          <a href="/policies/shipping">Shipping</a>
          <a href="/policies/returns">Returns</a>
          <a href="/policies/privacy">Privacy</a>
        </nav>
      </div>

      <aside className="checkout-sidebar commerce-panel">
        <div className="drawer-head"><div><p>Order summary</p><h2>{totals.itemCount} items</h2></div><PackageCheck size={20} /></div>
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
          <div><span>Estimated standard shipping</span><strong>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</strong></div>
        </div> : null}
      </aside>
    </section>
  );
}
