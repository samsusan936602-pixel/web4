export const SHOPIFY_FUTURE_ENDPOINTS = {
  storefrontApi: '/api/shopify/storefront',
  cartCreate: '/api/shopify/cart/create',
  cartLinesAdd: '/api/shopify/cart/lines/add',
  cartLinesUpdate: '/api/shopify/cart/lines/update',
  cartLinesRemove: '/api/shopify/cart/lines/remove',
  customerAccount: '/api/shopify/customer-account',
  customerPrivacy: '/api/privacy/consent'
};

function safeMediaImage(image = {}) {
  return {
    src: image.src,
    alt: image.alt,
    width: image.width,
    height: image.height,
    imageRole: image.imageRole,
    imagePosition: image.imagePosition || 'center',
    backgroundSize: image.backgroundSize || 'contain'
  };
}

export function mapProductToShopifyFutureProduct(product) {
  return {
    handle: product.slug,
    title: product.title,
    productType: product.category,
    tags: product.tags,
    variants: product.variants.map((variant) => ({
      sku: variant.sku,
      price: variant.price,
      selectedOptions: Object.entries(variant.selectedOptions).map(([name, value]) => ({ name, value }))
    })),
    metafields: {
      skinType: product.skinType,
      concern: product.concern,
      format: product.format,
      scent: product.scent,
      size: product.size,
      inci: product.inci,
      ingredients: product.ingredients,
      usageDirections: product.usageDirections,
      warnings: product.warnings,
      allergens: product.allergens,
      claimEvidenceLevel: product.benefitClaims.map((claim) => claim.evidenceLevel),
      batchTraceability: product.batchTraceability,
      media: {
        primaryImage: safeMediaImage(product.primaryImage),
        labelImage: safeMediaImage(product.labelImage),
        images: (product.images || []).map(safeMediaImage)
      }
    }
  };
}

export function mapCartLineToShopifyLineInput(line) {
  return {
    merchandiseId: String(line.variantId || ''),
    quantity: Math.max(1, Math.floor(Number(line.quantity) || 1))
  };
}

export function buildShopifyCartContract(lines = []) {
  return {
    status: 'future_shopify_storefront_api',
    endpoint: SHOPIFY_FUTURE_ENDPOINTS.cartCreate,
    operation: 'cartCreate',
    payload: {
      lines: lines.map(mapCartLineToShopifyLineInput),
      attributes: [
        { key: 'storefront', value: 'web4-static-demo' },
        { key: 'source_scope', value: 'authorized_only' }
      ]
    },
    liveHandoff: 'Use returned cart.checkoutUrl to redirect buyers to Shopify web checkout.'
  };
}

export function buildShopifyCustomerAccountContract(scope = 'profile') {
  return {
    status: 'future_shopify_customer_account_api',
    endpoint: SHOPIFY_FUTURE_ENDPOINTS.customerAccount,
    scope,
    authFlow: 'OAuth 2.0 authorization code with PKCE',
    customerScoped: true,
    payload: {
      discovery: [
        '/.well-known/openid-configuration',
        '/.well-known/customer-account-api'
      ],
      tokenStorage: 'server_only',
      frontendDemoState: 'localStorage_only',
      allowedData: ['profile', 'orders', 'addresses', 'returns']
    }
  };
}

export function buildShopifyPrivacyContract(preferences = {}) {
  return {
    status: 'future_shopify_customer_privacy_api',
    endpoint: SHOPIFY_FUTURE_ENDPOINTS.customerPrivacy,
    browserApi: 'window.Shopify.customerPrivacy',
    loadingPattern: 'wait_for_customer_privacy_api_ready',
    payload: {
      analytics: Boolean(preferences.analytics),
      marketing: Boolean(preferences.marketing),
      preferences: preferences.preferences !== false,
      saleOfData: !preferences.saleOptOut,
      globalPrivacyControl: Boolean(preferences.gpcSignal)
    }
  };
}
