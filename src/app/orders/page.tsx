import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import OrderLookupClient from '@/components/OrderLookupClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Order Lookup',
  description: 'Look up ORSC MAKEYON order details and return options.',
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
