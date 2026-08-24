import { NextResponse } from 'next/server';
import { buildSupportRequestDraft, validateSupportRequestDraft } from '@/lib/demo-storefront.mjs';
import { receivingEmail, sendBrevoEmail } from '@/lib/email.mjs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const validation = validateSupportRequestDraft(body);
  if (!validation.ok) return NextResponse.json({ ok: false, errors: validation.errors }, { status: 400 });
  const draft = buildSupportRequestDraft(body).payload;

  try {
    await sendBrevoEmail({
      to: receivingEmail,
      subject: `[ORSC MAKEYON] ${draft.topic}`,
      text: [
        `From: ${draft.email}`,
        `Topic: ${draft.topic}`,
        `Order: ${draft.orderNumber || 'Not provided'}`,
        `Product SKU: ${draft.productSku || 'Not provided'}`,
        '',
        draft.message
      ].join('\n')
    });
    return NextResponse.json({ ok: true, message: 'Your support request has been sent.' });
  } catch (error) {
    console.error('support_email_failed', error);
    return NextResponse.json({ ok: false, message: 'Support email is temporarily unavailable. Please try again or call customer care.' }, { status: 503 });
  }
}
