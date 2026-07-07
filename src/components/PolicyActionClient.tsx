'use client';

import { useEffect, useState } from 'react';
import { Check, ShieldCheck, Siren } from 'lucide-react';
import { products } from '@/lib/catalog.mjs';
import {
  DEMO_ADVERSE_EVENT_STORAGE_KEY,
  buildAdverseEventDraft,
  buildPrivacyPreferenceDraft,
  validateAdverseEventDraft
} from '@/lib/demo-storefront.mjs';
import { PRIVACY_STORAGE_KEY, normalizePrivacyConsent } from '@/lib/storefront-commerce.mjs';
import { buildShopifyPrivacyContract } from '@/lib/shopify-contracts.mjs';

export default function PolicyActionClient({ slug }: { slug: string }) {
  if (['privacy', 'california-privacy', 'do-not-sell-share', 'cookie-policy'].includes(slug)) return <PrivacyCenter />;
  if (slug === 'product-issue-reporting') return <AdverseEventForm />;
  if (slug === 'returns') return <ReturnPreview />;
  if (['contact', 'claims-substantiation', 'intellectual-property'].includes(slug)) return <ContactPreview slug={slug} />;
  return null;
}

function PrivacyCenter() {
  const [prefs, setPrefs] = useState(() => normalizePrivacyConsent({ analytics: true, marketing: false, preferences: true, saleOptOut: false, gpcSignal: false }));
  const [saved, setSaved] = useState(false);
  const draft = buildPrivacyPreferenceDraft(prefs);
  const shopifyDraft = buildShopifyPrivacyContract(prefs);

  useEffect(() => {
    const savedPrefs = JSON.parse(window.localStorage.getItem(PRIVACY_STORAGE_KEY) || 'null');
    const globalPrivacyControl = Boolean((navigator as any).globalPrivacyControl);
    setPrefs((current) => normalizePrivacyConsent(savedPrefs || current, { globalPrivacyControl }));
  }, []);

  function savePrefs() {
    const globalPrivacyControl = Boolean((navigator as any).globalPrivacyControl);
    const normalized = normalizePrivacyConsent(prefs, { globalPrivacyControl });
    window.localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(normalized));
    setPrefs(normalized);
    setSaved(true);
  }

  function updatePreference(key: keyof typeof prefs, value: boolean) {
    setPrefs((current) => normalizePrivacyConsent({ ...current, [key]: value }));
  }

  return (
    <section className="policy-action-panel">
      <div>
        <ShieldCheck size={22} />
        <h2>Privacy preference center</h2>
        <p>Preferences stay in this browser on the static storefront. Live consent will sync through secure privacy services before real commerce is enabled.</p>
      </div>
      <div className="preference-grid">
        {[
          ['analytics', 'Analytics'],
          ['marketing', 'Marketing'],
          ['preferences', 'Preferences'],
          ['saleOptOut', 'Do not sell/share'],
          ['gpcSignal', 'Global Privacy Control signal']
        ].map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={Boolean(prefs[key as keyof typeof prefs])}
              disabled={Boolean(prefs.gpcSignal) && ['marketing', 'saleOptOut'].includes(key)}
              onChange={(event) => updatePreference(key as keyof typeof prefs, event.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>
      <code>{draft.endpoint} / {shopifyDraft.loadingPattern}</code>
      {prefs.gpcSignal ? <p className="form-success">Global Privacy Control is represented in this browser-only consent payload.</p> : null}
      <button type="button" className="primary" onClick={savePrefs}>Save privacy choices</button>
      {saved ? <p className="form-success"><Check size={15} /> Privacy choices saved in this browser.</p> : null}
    </section>
  );
}

function AdverseEventForm() {
  const [draft, setDraft] = useState({
    productSku: products[0].variants[0].sku,
    productName: products[0].title,
    lotCode: '',
    dateUsed: '',
    email: '',
    description: '',
    privacyNoticeAccepted: false
  });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const report = buildAdverseEventDraft(draft);

  function update(key: keyof typeof draft, value: string | boolean) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    const validation = validateAdverseEventDraft(draft);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      setMessage('');
      return;
    }
    window.localStorage.setItem(DEMO_ADVERSE_EVENT_STORAGE_KEY, JSON.stringify(report));
    setErrors({});
    setMessage('Product issue report saved in this browser. Live reporting requires secure support intake and quality review.');
  }

  return (
    <section className="policy-action-panel adverse-panel">
      <div>
        <Siren size={22} />
        <h2>Product issue report</h2>
        <p>Collects the information customer care needs before secure support routing is enabled.</p>
      </div>
      <div className="policy-form-grid">
        <label>Product
          <select value={draft.productSku} onChange={(event) => {
            const product = products.find((item) => item.variants.some((variant) => variant.sku === event.target.value)) || products[0];
            update('productSku', event.target.value);
            update('productName', product.title);
          }}>
            {products.map((product) => <option key={product.id} value={product.variants[0].sku}>{product.title}</option>)}
          </select>
        </label>
        <label>Lot code<input value={draft.lotCode} onChange={(event) => update('lotCode', event.target.value)} placeholder="LOT-2026-A" /></label>
        <label>Date used<input type="date" value={draft.dateUsed} onChange={(event) => update('dateUsed', event.target.value)} /></label>
        <label>Email<input value={draft.email} onChange={(event) => update('email', event.target.value)} placeholder="care@example.com" /></label>
        <label className="wide-field">Description<textarea value={draft.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe what happened and when." /></label>
        <label className="checkbox-row wide-field"><input type="checkbox" checked={draft.privacyNoticeAccepted} onChange={(event) => update('privacyNoticeAccepted', event.target.checked)} /> I reviewed the privacy notice for this browser-only intake.</label>
      </div>
      {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
      <button type="button" className="primary" onClick={save}>Save product issue report</button>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}

function ReturnPreview() {
  return (
    <section className="policy-action-panel">
      <h2>Return request preview</h2>
      <p>Return eligibility depends on hygiene review, order status, and support approval. This static storefront routes customers to account order history first.</p>
      <a className="primary" href="/account">Open account</a>
    </section>
  );
}

function ContactPreview({ slug }: { slug: string }) {
  const [sent, setSent] = useState(false);
  const heading = slug === 'intellectual-property'
    ? 'Rights notice intake'
    : slug === 'claims-substantiation'
      ? 'Product claim question'
      : 'Contact support';
  return (
    <section className="policy-action-panel">
      <h2>{heading}</h2>
      <div className="policy-form-grid">
        <label>Email<input placeholder="customer@example.com" /></label>
        <label>Topic<select><option>Product question</option><option>Order support</option><option>Compliance request</option></select></label>
        <label className="wide-field">Message<textarea placeholder="Tell us what you need help with." /></label>
      </div>
      <button type="button" className="primary" onClick={() => setSent(true)}>Save support request</button>
      {sent ? <p className="form-success">Support request saved in this browser. Live support routing is not active on the static storefront.</p> : null}
    </section>
  );
}
