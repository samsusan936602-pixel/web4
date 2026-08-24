import { NextResponse } from 'next/server';
import { buildNewsletterPayload, validateNewsletterPayload } from '@/lib/storefront-commerce.mjs';
import { buildNewsletterContract } from '@/lib/commerce-contracts.mjs';
import { receivingEmail, sendBrevoEmail } from '@/lib/email.mjs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const payload = buildNewsletterPayload(body.email);
  const validation = validateNewsletterPayload(payload);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, message: validation.message }, { status: 400 });
  }
  try {
    await sendBrevoEmail({
      to: receivingEmail,
      subject: '[ORSC MAKEYON] New newsletter signup',
      text: `New newsletter signup: ${payload.email}\nSource: ${payload.source}`
    });
    return NextResponse.json({ ok: true, message: 'You are subscribed.', contract: buildNewsletterContract(payload) });
  } catch (error) {
    console.error('newsletter_email_failed', error);
    return NextResponse.json({ ok: false, message: 'Newsletter signup is temporarily unavailable.' }, { status: 503 });
  }
}
