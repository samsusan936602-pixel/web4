import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import CheckoutClient from '@/components/CheckoutClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Demo Checkout',
  description: 'A complete static checkout preview for contact, shipping, delivery, review, and order confirmation.',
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
