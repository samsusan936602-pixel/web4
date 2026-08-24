import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (!sessionId?.startsWith('cs_')) return NextResponse.json({ error: 'Missing checkout session.' }, { status: 400 });

  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    return NextResponse.json({
      id: session.id,
      status: session.status,
      paymentStatus: session.payment_status,
      customerEmail: session.customer_details?.email || session.customer_email || '',
      amountTotal: session.amount_total || 0,
      currency: session.currency || 'usd'
    });
  } catch {
    return NextResponse.json({ error: 'Unable to retrieve checkout status.' }, { status: 404 });
  }
}
