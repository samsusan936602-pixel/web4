import Stripe from 'stripe';

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('Stripe is not configured.');

  return new Stripe(secretKey, {
    apiVersion: '2026-07-29.dahlia',
    typescript: true
  });
}

export function checkoutOrigin() {
  return (process.env.SITE_URL || 'https://makelora.com').replace(/\/$/, '');
}
