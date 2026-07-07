'use client';

import { useState } from 'react';
import { MailCheck, MessageCircle } from 'lucide-react';
import { products } from '@/lib/catalog.mjs';
import {
  SUPPORT_REQUEST_STORAGE_KEY,
  buildSupportRequestDraft,
  validateSupportRequestDraft
} from '@/lib/demo-storefront.mjs';

const topics = [
  'Product question',
  'Order support',
  'Returns',
  'Privacy request',
  'Accessibility',
  'Product issue',
  'Intellectual property'
];

export default function SupportFormClient() {
  const [draft, setDraft] = useState({
    email: '',
    topic: '',
    orderNumber: '',
    productSku: '',
    message: '',
    privacyNoticeAccepted: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  function update(key: keyof typeof draft, value: string | boolean) {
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
    const validation = validateSupportRequestDraft(draft);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setSaved(false);
      return;
    }
    window.localStorage.setItem(SUPPORT_REQUEST_STORAGE_KEY, JSON.stringify(buildSupportRequestDraft(draft)));
    setErrors({});
    setSaved(true);
  }

  return (
    <section className="account-portal support-page">
      <div className="commerce-panel account-welcome">
        <span className="contract-label">Contact</span>
        <h1>How can we help?</h1>
        <p>Send a browser-only support request while the storefront remains static. Live support routing will be connected before real commerce is enabled.</p>
      </div>
      <div className="account-panels">
        <form className="commerce-panel account-form" onSubmit={submit}>
          <MessageCircle size={22} />
          <h2>Support request</h2>
          <label>Email<input value={draft.email} onChange={(event) => update('email', event.target.value)} placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} /></label>
          <label>Topic<select value={draft.topic} onChange={(event) => update('topic', event.target.value)} aria-invalid={Boolean(errors.topic)}>
            <option value="">Choose a topic</option>
            {topics.map((topic) => <option key={topic}>{topic}</option>)}
          </select></label>
          <label>Order number optional<input value={draft.orderNumber} onChange={(event) => update('orderNumber', event.target.value)} placeholder="AL-2026-1001" /></label>
          <label>Product optional<select value={draft.productSku} onChange={(event) => update('productSku', event.target.value)}>
            <option value="">No product selected</option>
            {products.slice(0, 50).map((product) => <option key={product.id} value={product.variants[0].sku}>{product.title}</option>)}
          </select></label>
          <label className="wide-field">Message<textarea value={draft.message} onChange={(event) => update('message', event.target.value)} placeholder="Tell us what you need help with." aria-invalid={Boolean(errors.message)} /></label>
          <label className="checkbox-row wide-field"><input type="checkbox" checked={draft.privacyNoticeAccepted} onChange={(event) => update('privacyNoticeAccepted', event.target.checked)} /> I understand this static form saves the request in this browser only.</label>
          {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
          <p className="static-flow-note">No support request is transmitted from this static storefront.</p>
          <button type="submit" className="primary">Save support request</button>
          {saved ? <p className="form-success"><MailCheck size={15} /> Support request saved in this browser.</p> : null}
        </form>
        <aside className="commerce-panel">
          <h2>Response expectations</h2>
          <p>After launch, customer care expects to acknowledge most messages within 2 business days. Privacy, accessibility, rights, and product quality requests may require extra review.</p>
          <a className="secondary" href="/help">Browse help center</a>
        </aside>
      </div>
    </section>
  );
}
