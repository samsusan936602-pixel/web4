'use client';

import { useState } from 'react';
import { MailCheck, MessageCircle } from 'lucide-react';
import { brand, products } from '@/lib/catalog.mjs';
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
  const [sending, setSending] = useState(false);
  const [sendMessage, setSendMessage] = useState('');

  function update(key: keyof typeof draft, value: string | boolean) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setSaved(false);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateSupportRequestDraft(draft);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setSaved(false);
      return;
    }
    window.localStorage.setItem(SUPPORT_REQUEST_STORAGE_KEY, JSON.stringify(buildSupportRequestDraft(draft)));
    setErrors({});
    setSending(true);
    setSendMessage('');
    const response = await fetch('/api/support/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft)
    }).then((result) => result.json()).catch(() => ({ ok: false, message: 'Support email is temporarily unavailable.' }));
    setSending(false);
    setSaved(Boolean(response.ok));
    setSendMessage(response.message || '');
  }

  return (
    <section className="account-portal support-page">
      <div className="commerce-panel account-welcome">
        <span className="contract-label">Contact</span>
        <h1>How can we help?</h1>
        <p>Send customer care a product, order, returns, privacy, accessibility, product quality, or rights-related request.</p>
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
          <label className="checkbox-row wide-field"><input type="checkbox" checked={draft.privacyNoticeAccepted} onChange={(event) => update('privacyNoticeAccepted', event.target.checked)} /> I reviewed the privacy notice for this request.</label>
          {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
          <p className="static-flow-note">You can also call {brand.phoneNumber} for customer care.</p>
          <button type="submit" className="primary" disabled={sending}>{sending ? 'Sending…' : 'Send support request'}</button>
          {sendMessage ? <p className={saved ? 'form-success' : 'form-error-list'}>{saved ? <MailCheck size={15} /> : null} {sendMessage}</p> : null}
        </form>
        <aside className="commerce-panel">
          <h2>Response expectations</h2>
          <p>Customer care aims to acknowledge most messages within 2 business days. Privacy, accessibility, rights, and product quality requests may require extra review.</p>
          <a className="secondary" href="/help">Browse help center</a>
        </aside>
      </div>
    </section>
  );
}
