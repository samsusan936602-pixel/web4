'use client';

import { useEffect, useMemo, useState } from 'react';
import { LogOut, PackageCheck, RotateCcw, ShieldCheck, UserRound } from 'lucide-react';
import {
  DEMO_ADDRESS_STORAGE_KEY,
  DEMO_ORDER_STORAGE_KEY,
  DEMO_PRIVACY_REQUEST_STORAGE_KEY,
  DEMO_RETURN_REQUEST_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  buildReturnRequestDraft,
  buildDemoSession,
  validateDemoAccountForm,
  validateReturnRequestDraft
} from '@/lib/demo-storefront.mjs';
import { WISHLIST_STORAGE_KEY } from '@/lib/storefront-commerce.mjs';
import { formatPrice, products } from '@/lib/catalog.mjs';

type Mode = 'login' | 'register' | 'recovery';

type Draft = {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  marketingOptIn: boolean;
};

const initialDraft: Draft = {
  email: '',
  firstName: '',
  lastName: '',
  password: '',
  marketingOptIn: false
};

export default function AccountClient() {
  const [mode, setMode] = useState<Mode>('login');
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [session, setSession] = useState<ReturnType<typeof buildDemoSession> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [address, setAddress] = useState('100 Aurelia Way, Los Angeles, CA 90001');
  const [privacyRequest, setPrivacyRequest] = useState('No active privacy request.');
  const [returnReason, setReturnReason] = useState('');
  const [returnMessage, setReturnMessage] = useState('No return request queued.');
  const [returnErrors, setReturnErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedSession = JSON.parse(window.localStorage.getItem(DEMO_SESSION_STORAGE_KEY) || 'null');
    const savedOrder = JSON.parse(window.localStorage.getItem(DEMO_ORDER_STORAGE_KEY) || 'null');
    const savedWishlist = JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
    const savedAddress = JSON.parse(window.localStorage.getItem(DEMO_ADDRESS_STORAGE_KEY) || 'null');
    const savedPrivacy = JSON.parse(window.localStorage.getItem(DEMO_PRIVACY_REQUEST_STORAGE_KEY) || 'null');
    const savedReturn = JSON.parse(window.localStorage.getItem(DEMO_RETURN_REQUEST_STORAGE_KEY) || 'null');
    if (savedSession) setSession(savedSession);
    if (savedOrder) setOrders([savedOrder]);
    if (Array.isArray(savedWishlist)) setWishlist(savedWishlist);
    if (savedAddress) setAddress(savedAddress);
    if (savedPrivacy) setPrivacyRequest(savedPrivacy.message);
    if (savedReturn) setReturnMessage('Browser-only return request saved.');
  }, []);

  const wishlistProducts = useMemo(() => wishlist.map((id) => products.find((product) => product.id === id)).filter(Boolean), [wishlist]);

  function updateDraft(key: keyof Draft, value: string | boolean) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateDemoAccountForm(mode, draft);
    if (!validation.ok) {
      setErrors(validation.errors as unknown as Record<string, string>);
      return;
    }
    if (mode === 'recovery') {
      setMessage('Recovery instructions prepared for this browser. Live accounts will use secure email authentication.');
      return;
    }
    const nextSession = buildDemoSession(draft);
    window.localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setMessage('Account saved in this browser.');
    setErrors({});
  }

  function logout() {
    window.localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    setSession(null);
    setMessage('Signed out on this device.');
  }

  function saveAddress() {
    window.localStorage.setItem(DEMO_ADDRESS_STORAGE_KEY, JSON.stringify(address));
    setMessage('Address saved in this browser.');
  }

  function requestPrivacyAction() {
    const request = { message: 'Browser-only privacy request saved for review.', createdAt: new Date().toISOString() };
    window.localStorage.setItem(DEMO_PRIVACY_REQUEST_STORAGE_KEY, JSON.stringify(request));
    setPrivacyRequest(`${request.message} Created ${new Date(request.createdAt).toLocaleDateString()}.`);
  }

  function requestReturnAction() {
    const firstOrder = orders[0];
    const validation = validateReturnRequestDraft({
      orderNumber: firstOrder?.orderNumber,
      reason: returnReason,
      email: session?.email
    });
    if (!validation.ok) {
      setReturnErrors(validation.errors as unknown as Record<string, string>);
      return;
    }
    const request = buildReturnRequestDraft({
      orderNumber: firstOrder.orderNumber,
      reason: returnReason,
      email: session?.email,
      notes: 'Static storefront return request. Eligibility will be reviewed when commerce is enabled.'
    });
    window.localStorage.setItem(DEMO_RETURN_REQUEST_STORAGE_KEY, JSON.stringify(request));
    setReturnErrors({});
    setReturnMessage('Browser-only return request saved. Support will review hygiene, order status, and final eligibility when commerce is enabled.');
  }

  if (!session) {
    return (
      <section className="account-demo-grid">
        <div className="commerce-panel account-auth-panel">
          <span className="contract-label">Customer account</span>
          <h1>{mode === 'register' ? 'Create account.' : mode === 'recovery' ? 'Recover access.' : 'Welcome back.'}</h1>
          <p>This static storefront keeps account activity in this browser. Live customer accounts will connect through secure customer authentication before real orders are enabled.</p>
          <div className="account-mode-tabs">
            {(['login', 'register', 'recovery'] as Mode[]).map((item) => (
              <button type="button" key={item} className={mode === item ? 'active' : ''} onClick={() => {
                setMode(item);
                setErrors({});
                setMessage('');
              }}>{item}</button>
            ))}
          </div>
          <form className="account-form" onSubmit={submit}>
            {mode === 'register' ? (
              <>
                <label>First name<input value={draft.firstName} onChange={(event) => updateDraft('firstName', event.target.value)} aria-invalid={Boolean(errors.firstName)} /></label>
                <label>Last name<input value={draft.lastName} onChange={(event) => updateDraft('lastName', event.target.value)} aria-invalid={Boolean(errors.lastName)} /></label>
              </>
            ) : null}
            <label>Email<input value={draft.email} onChange={(event) => updateDraft('email', event.target.value)} placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} /></label>
            {mode !== 'recovery' ? <label>Password<input type="password" value={draft.password} onChange={(event) => updateDraft('password', event.target.value)} aria-invalid={Boolean(errors.password)} /></label> : null}
            {mode === 'register' ? <label className="checkbox-row"><input type="checkbox" checked={draft.marketingOptIn} onChange={(event) => updateDraft('marketingOptIn', event.target.checked)} /> Email launch notes and product education.</label> : null}
            {Object.values(errors).length ? <div className="form-error-list">{Object.values(errors).map((error) => <span key={error}>{error}</span>)}</div> : null}
            {message ? <p className="form-success">{message}</p> : null}
            <p className="static-flow-note">No account is created on a server from this static storefront.</p>
            <button type="submit" className="primary">{mode === 'recovery' ? 'Prepare recovery email' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
          </form>
        </div>
        <aside className="commerce-panel account-trust-panel">
          <UserRound size={26} />
          <strong>What this portal will show</strong>
          <p>Profile, orders, returns, addresses, wishlist, and privacy requests. No real customer data leaves the browser.</p>
        </aside>
      </section>
    );
  }

  return (
    <section className="account-portal">
      <div className="commerce-panel account-welcome">
        <span className="contract-label">Signed in</span>
        <h1>Hello, {session.firstName}.</h1>
        <p>{session.email} is signed in on this device. Live customer data will use secure customer authentication when commerce is enabled.</p>
        <p className="static-flow-note">No account is created on a server from this static storefront.</p>
        {message ? <p className="form-success">{message}</p> : null}
        <button type="button" className="secondary" onClick={logout}><LogOut size={16} /> Log out</button>
      </div>

      <div className="account-panels">
        <article className="commerce-panel">
          <PackageCheck size={22} />
          <h2>Orders</h2>
          {orders.length ? orders.map((order) => (
            <div className="account-row" key={order.orderNumber}>
              <span>{order.orderNumber}</span>
              <strong>{formatPrice(order.totals.total)}</strong>
              <em>{order.status}</em>
            </div>
          )) : <p>No browser-saved order reviews yet. Complete checkout to populate this panel.</p>}
        </article>

        <article className="commerce-panel">
          <RotateCcw size={22} />
          <h2>Returns</h2>
          <p>Return requests are available after a browser-saved order review. Hygiene review and final approval happen through support when commerce is enabled.</p>
          <textarea value={returnReason} onChange={(event) => setReturnReason(event.target.value)} aria-label="Return reason" placeholder="Reason for return request" disabled={!orders.length} />
          {Object.values(returnErrors).length ? <div className="form-error-list">{Object.values(returnErrors).map((error) => <span key={error}>{error}</span>)}</div> : null}
          <button type="button" className="secondary" disabled={!orders.length} onClick={requestReturnAction}>Start return request</button>
          <p className="account-status">{returnMessage}</p>
        </article>

        <article className="commerce-panel">
          <UserRound size={22} />
          <h2>Address book</h2>
          <textarea value={address} onChange={(event) => setAddress(event.target.value)} aria-label="Saved address" />
          <button type="button" className="primary" onClick={saveAddress}>Save address</button>
        </article>

        <article className="commerce-panel">
          <HeartList products={wishlistProducts} />
        </article>

        <article className="commerce-panel">
          <ShieldCheck size={22} />
          <h2>Privacy requests</h2>
          <p>{privacyRequest}</p>
          <button type="button" className="secondary" onClick={requestPrivacyAction}>Save access/delete request</button>
        </article>
      </div>
    </section>
  );
}

function HeartList({ products: wishlistProducts }: { products: any[] }) {
  return (
    <>
      <UserRound size={22} />
      <h2>Wishlist</h2>
      {wishlistProducts.length ? wishlistProducts.map((product) => (
        <a className="account-row" href={`/products/${product.slug}`} key={product.id}>
          <span>{product.title}</span>
          <strong>{formatPrice(product.price)}</strong>
        </a>
            )) : <p>Saved formulas appear here after using heart buttons on product cards.</p>}
    </>
  );
}
