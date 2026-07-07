import { NextResponse } from 'next/server';
import { buildNewsletterPayload, validateNewsletterPayload } from '@/lib/storefront-commerce.mjs';
import { buildNewsletterContract } from '@/lib/commerce-contracts.mjs';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const payload = buildNewsletterPayload(body.email);
  const validation = validateNewsletterPayload(payload);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, message: validation.message }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    message: validation.message,
    contract: buildNewsletterContract(payload)
  });
}
