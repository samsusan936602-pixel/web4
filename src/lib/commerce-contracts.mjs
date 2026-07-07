export const COMMERCE_BACKEND_STATUS = 'backend_required';

export const COMMERCE_ENDPOINTS = {
  login: { method: 'POST', path: '/api/auth/login' },
  register: { method: 'POST', path: '/api/auth/register' },
  session: { method: 'GET', path: '/api/auth/session' },
  cart: { method: 'POST', path: '/api/cart' },
  checkout: { method: 'POST', path: '/api/checkout' },
  order: { method: 'GET', path: '/api/orders/:id' },
  account: { method: 'GET', path: '/api/account' },
  accountOrders: { method: 'GET', path: '/api/account/orders' },
  newsletter: { method: 'POST', path: '/api/newsletter' },
  privacyConsent: { method: 'POST', path: '/api/privacy/consent' },
  adverseEvent: { method: 'POST', path: '/api/support/adverse-event' }
};

function backendRequired(endpointKey, message, extra = {}) {
  const endpoint = COMMERCE_ENDPOINTS[endpointKey];
  return {
    status: COMMERCE_BACKEND_STATUS,
    endpoint: endpoint.path,
    method: endpoint.method,
    message,
    ...extra
  };
}

function clean(value) {
  return String(value || '').trim();
}

function normalizeEmail(value) {
  return clean(value).toLowerCase();
}

function publicCartLine(line) {
  return {
    productId: clean(line.productId),
    variantId: clean(line.variantId),
    sku: clean(line.sku),
    title: clean(line.title),
    quantity: Math.max(1, Math.floor(Number(line.quantity) || 1)),
    unitPrice: Number(line.unitPrice) || 0,
    currency: line.currency === 'USD' ? 'USD' : 'USD',
    image: line.image || '/images/products-contact.png',
    selectedOptions: line.selectedOptions || {}
  };
}

export function buildAuthContract(kind, input = {}) {
  const key = kind === 'register' ? 'register' : 'login';
  return backendRequired(key, `${kind === 'register' ? 'Registration' : 'Login'} connects when the authentication backend is enabled.`, {
    payload: {
      email: normalizeEmail(input.email),
      firstName: clean(input.firstName),
      lastName: clean(input.lastName),
      passwordRequired: true,
      marketingOptIn: Boolean(input.marketingOptIn),
      source: `${key}_page`
    }
  });
}

export function buildSessionContract() {
  return backendRequired('session', 'Customer session lookup requires the authentication backend.', { account: null });
}

export function buildAccountContract() {
  return backendRequired('account', 'Account profile, addresses, and privacy requests require customer authentication services.', {
    account: null
  });
}

export function buildOrderHistoryContract() {
  return backendRequired('accountOrders', 'Order history requires customer authentication and order services.', {
    orders: []
  });
}

export function buildCartContract(lines = []) {
  return backendRequired('cart', 'Cart persistence connects when the commerce backend is enabled.', {
    payload: { lines: Array.isArray(lines) ? lines.map(publicCartLine) : [] }
  });
}

export function buildCheckoutDraft(cartLines = []) {
  const lines = Array.isArray(cartLines) ? cartLines.map(publicCartLine) : [];
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  return backendRequired('checkout', 'Checkout is ready for backend payment, tax, inventory, and order services.', {
    canSubmit: false,
    currency: 'USD',
    lines,
    itemCount,
    subtotal
  });
}

export function buildNewsletterContract(input = {}) {
  return backendRequired('newsletter', 'Newsletter subscription connects to the email service backend.', {
    payload: {
      email: normalizeEmail(input.email),
      consent: Boolean(input.consent),
      source: clean(input.source) || 'storefront_footer'
    }
  });
}

export function buildPrivacyConsentContract(input = {}) {
  return backendRequired('privacyConsent', 'Customer privacy consent will sync with the commerce platform privacy API.', {
    payload: {
      analytics: Boolean(input.analytics),
      marketing: Boolean(input.marketing),
      preferences: Boolean(input.preferences),
      headlessStorefront: true,
      checkoutRootDomain: 'checkout.example.com',
      storefrontRootDomain: 'aurelia-labs.example'
    }
  });
}

export function buildAdverseEventContract(input = {}) {
  return backendRequired('adverseEvent', 'Adverse event reports require secure support intake and compliance review services.', {
    payload: {
      productSku: clean(input.productSku),
      lotCode: clean(input.lotCode),
      email: normalizeEmail(input.email),
      descriptionRequired: true,
      privacyNoticeAccepted: Boolean(input.privacyNoticeAccepted)
    }
  });
}
