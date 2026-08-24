import { NextResponse } from 'next/server';
import { products } from '@/lib/catalog.mjs';
import { checkoutOrigin, getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

type RequestedLine = { productId?: string; variantId?: string; quantity?: number };

function validLines(input: unknown) {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 24).flatMap((requested: RequestedLine) => {
    const product = products.find((item) => item.id === requested?.productId);
    const variant = product?.variants.find((item) => item.id === requested?.variantId || item.variantId === requested?.variantId);
    if (!product || !variant) return [];

    return [{ product, variant, quantity: Math.max(1, Math.min(10, Math.floor(Number(requested.quantity) || 1))) }];
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const lines = validLines(body.lines);
    if (!lines.length) return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });

    const subtotal = lines.reduce((sum, line) => sum + Number(line.variant.price) * line.quantity, 0);
    const standardShipping = subtotal >= 75 ? 0 : 800;
    const stripe = getStripe();
    const origin = checkoutOrigin();

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      ui_mode: 'embedded_page',
      return_url: `${origin}/checkout?session_id={CHECKOUT_SESSION_ID}`,
      redirect_on_completion: 'always',
      billing_address_collection: 'required',
      shipping_address_collection: { allowed_countries: ['US'] },
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: true },
      adaptive_pricing: { enabled: false },
      customer_creation: 'always',
      line_items: lines.map(({ product, variant, quantity }) => ({
        quantity,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(Number(variant.price) * 100),
          product_data: {
            name: product.title,
            metadata: { product_id: product.id, variant_id: variant.id || variant.variantId, sku: variant.sku || product.sku }
          }
        }
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: standardShipping, currency: 'usd' },
            display_name: standardShipping === 0 ? 'Standard shipping — Free' : 'Standard shipping',
            delivery_estimate: { minimum: { unit: 'business_day', value: 3 }, maximum: { unit: 'business_day', value: 6 } }
          }
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: 1600, currency: 'usd' },
            display_name: 'Expedited shipping',
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 3 } }
          }
        }
      ],
      metadata: {
        order_source: 'makelora_storefront',
        fulfillment_mode: 'A'
      }
    });

    if (!session.client_secret) throw new Error('Stripe did not return a Checkout client secret.');
    return NextResponse.json({ clientSecret: session.client_secret });
  } catch (error) {
    console.error('stripe_checkout_session_failed', error);
    return NextResponse.json({ error: 'Secure checkout is temporarily unavailable. Please try again.' }, { status: 503 });
  }
}
