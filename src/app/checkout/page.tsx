import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import CheckoutClient from '@/components/CheckoutClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Checkout',
  description: 'Review contact, shipping, delivery, payment readiness, and order details in ORSC MAKEYON checkout.',
  path: '/checkout'
}) as Metadata;

export default function CheckoutPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <CheckoutClient />
    </main>
  );
}
