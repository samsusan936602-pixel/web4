import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { receivingEmail, sendBrevoEmail } from '@/lib/email.mjs';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

function money(amount = 0, currency = 'usd') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(amount / 100);
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch (error) {
    console.warn('stripe_webhook_signature_failed', error);
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === 'paid') {
      const address = session.collected_information?.shipping_details?.address;
      const shipping = address ? [address.line1, address.line2, `${address.city || ''}, ${address.state || ''} ${address.postal_code || ''}`.trim(), address.country].filter(Boolean).join(', ') : 'Collected in Stripe';
      const text = [
        'A Stripe Checkout payment succeeded.',
        `Session: ${session.id}`,
        `Customer: ${session.customer_details?.email || session.customer_email || 'Not available'}`,
        `Amount: ${money(session.amount_total || 0, session.currency || 'usd')}`,
        `Shipping: ${shipping}`,
        `Stripe Dashboard: https://dashboard.stripe.com/payments/${session.payment_intent || session.id}`
      ].join('\n');

      try {
        await sendBrevoEmail({ to: receivingEmail, subject: `New paid order — ${money(session.amount_total || 0, session.currency || 'usd')}`, text });
      } catch (error) {
        console.error('stripe_order_notification_failed', error);
        return NextResponse.json({ error: 'Order notification failed.' }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
