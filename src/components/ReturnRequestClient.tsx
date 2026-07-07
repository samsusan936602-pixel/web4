'use client';

import { useEffect, useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { products } from '@/lib/catalog.mjs';
import {
  DEMO_ORDER_STORAGE_KEY,
  DEMO_RETURN_REQUEST_STORAGE_KEY,
  buildReturnRequestDraft,
  validateReturnRequestDraft
} from '@/lib/demo-storefront.mjs';

const reasons = ['Ordered by mistake', 'Item arrived damaged', 'Wrong item received', 'Unopened item no longer needed', 'Product question'];
const conditions = ['Unopened', 'Opened for inspection', 'Arrived damaged', 'Incorrect item'];

export default function ReturnRequestClient() {
  const [draft, setDraft] = useState({
    orderNumber: '',
    email: '',
    productSku: '',
    reason: '',
    condition: '',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const order = JSON.parse(window.localStorage.getItem(DEMO_ORDER_STORAGE_KEY) || 'null');
    if (order) {
      setDraft((current) => ({
        ...current,
        orderNumber: order.orderNumber || '',
        email: order.email || ''
      }));
    }
  }, []);

  function update(key: keyof typeof draft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setSaved(false);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateReturnRequestDraft(draft);
    const nextErrors: Record<string, string> = { ...(validation.errors as unknown as Record<string, string>) };
    if (!draft.condition) nextErrors.condition = 'Choose the item condition.';
    if (!validation.ok || Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setSaved(false);
      return;
    }
    const request = buildReturnRequestDraft({
      ...draft,
      notes: [draft.condition, draft.productSku, draft.notes].filter(Boolean).join(' / ')
    });
    window.localStorage.setItem(DEMO_RETURN_REQUEST_STORAGE_KEY, JSON.stringify(request));
    setErrors({});
    setSaved(true);
  }

  return (
    <section className="account-portal support-page">
      <div className="commerce-panel account-welcome">
        <span className="contract-label">Returns</span>
        <h1>Start a return request.</h1>
        <p>Return eligibility depends on order status, item condition, hygiene review, and final support approval. This static form saves the request in your browser only.</p>
        <div className="checkout-actions">
          <a className="secondary" href="/policies/returns">Returns policy</a>
          <a className="secondary" href="/orders">Order lookup</a>
        </div>
      </div>
      <div className="account-panels">
        <form className="commerce-panel account-form" onSubmit={submit}>
          <RotateCcw size={22} />
          <h2>Return details</h2>
          <label>Order number<input value={draft.orderNumber} onChange={(event) => update('orderNumber', event.target.value)} placeholder="AL-2026-1001" aria-invalid={Boolean(errors.orderNumber)} /></label>
          <label>Email<input value={draft.email} onChange={(event) => update('email', event.target.value)} placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} /></label>
          <label>Product<select value={draft.productSku} onChange={(event) => update('productSku', event.target.value)}>
            <option value="">Select a product if known</option>
            {products.slice(0, 50).map((product) => <option key={product.id} value={product.variants[0].sku}>{product.title}</option>)}
          </select></label>
          <label>Reason<select value={draft.reason} onChange={(event) => update('reason', event.target.value)} aria-invalid={Boolean(errors.reason)}>
            <option value="">Choose a reason</option>
            {reasons.map((reason) => <option key={reason}>{reason}</option>)}
          </select></label>
          <label>Condition<select value={draft.condition} onChange={(event) => update('condition', event.target.value)} aria-invalid={Boolean(errors.condition)}>
            <option value="">Choose item condition</option>
            {conditions.map((condition) => <option key={condition}>{condition}</option>)}
          </select></label>
          <label className="wide-field">Notes<textarea value={draft.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Add package condition, item status, or support context." /></label>
          <p className="static-flow-note">Photos may be requested by customer care after launch. Do not upload files in this static experience.</p>
          {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
          <button type="submit" className="primary">Save return request</button>
          {saved ? <p className="form-success">Return request saved in this browser.</p> : null}
        </form>
        <aside className="commerce-panel">
          <ShieldCheck size={22} />
          <h2>Before you submit</h2>
          <p>Keep the product, packaging, order number, and lot code available. Final refund or exchange handling depends on support review and the published returns policy.</p>
          <a className="secondary" href="/contact">Contact support</a>
        </aside>
      </div>
    </section>
  );
}
