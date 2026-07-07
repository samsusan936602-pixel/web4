import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import OrderLookupClient from '@/components/OrderLookupClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Order Lookup',
  description: 'Look up browser-saved order review details for the static AURELIA LABS storefront.',
  path: '/orders'
}) as Metadata;

export default function OrdersPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <OrderLookupClient />
    </main>
  );
}
