'use client';

import { useEffect, useState } from 'react';
import { PackageSearch, ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/lib/catalog.mjs';
import {
  DEMO_ORDER_STORAGE_KEY,
  validateOrderLookupDraft
} from '@/lib/demo-storefront.mjs';

type LookupDraft = {
  orderNumber: string;
  email: string;
};

export default function OrderLookupClient() {
  const [draft, setDraft] = useState<LookupDraft>({ orderNumber: '', email: '' });
  const [savedOrder, setSavedOrder] = useState<any | null>(null);
  const [foundOrder, setFoundOrder] = useState<any | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    const order = JSON.parse(window.localStorage.getItem(DEMO_ORDER_STORAGE_KEY) || 'null');
    if (order) {
      setSavedOrder(order);
      setDraft({
        orderNumber: order.orderNumber || '',
        email: order.email || ''
      });
    }
  }, []);

  function updateDraft(key: keyof LookupDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateOrderLookupDraft(draft);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setFoundOrder(null);
      setMessage('');
      return;
    }
    const matches = savedOrder
      && savedOrder.orderNumber === draft.orderNumber.trim()
      && String(savedOrder.email || '').toLowerCase() === draft.email.trim().toLowerCase();
    if (!matches) {
      setFoundOrder(null);
      setMessage('No order matches those details.');
      return;
    }
    setFoundOrder(savedOrder);
    setMessage('Order found.');
    setErrors({});
  }

  return (
    <section className="account-portal order-lookup-page">
      <div className="commerce-panel account-welcome">
        <span className="contract-label">Order lookup</span>
        <h1>Find your order.</h1>
        <p>Enter the order number and email from checkout to review order details and return options.</p>
      </div>

      <div className="account-panels">
        <form className="commerce-panel account-form" onSubmit={submit}>
          <PackageSearch size={22} />
          <h2>Order details</h2>
          <label>
            Order number
            <input value={draft.orderNumber} onChange={(event) => updateDraft('orderNumber', event.target.value)} placeholder="AL-2026-1001" aria-invalid={Boolean(errors.orderNumber)} />
          </label>
          <label>
            Email
            <input value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} />
          </label>
          {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
          {message ? <p className={foundOrder ? 'form-success' : 'form-error'}>{message}</p> : null}
          <button type="submit" className="primary">Look up order</button>
        </form>

        <article className="commerce-panel">
          <ShieldCheck size={22} />
          <h2>Saved review</h2>
          {foundOrder ? (
            <div className="order-lookup-result">
              <div className="account-row">
                <span>{foundOrder.orderNumber}</span>
                <strong>{formatPrice(foundOrder.totals.total)}</strong>
              </div>
              <p>{foundOrder.lines.length} item{foundOrder.lines.length === 1 ? '' : 's'} saved on {new Date(foundOrder.createdAt).toLocaleDateString()}.</p>
              <p>Status: {foundOrder.status || 'Order review pending'}.</p>
              <a className="secondary" href="/returns">Start a return</a>
            </div>
          ) : (
            <p>Enter the order number and email from the checkout confirmation to view order details on this device.</p>
          )}
        </article>
      </div>
    </section>
  );
}
