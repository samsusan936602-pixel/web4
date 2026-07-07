import type { Metadata } from 'next';
import AccountClient from '@/components/AccountClient';
import SubpageHeader from '@/components/SubpageHeader';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Demo Account',
  description: 'A static customer portal preview for login, orders, addresses, returns, wishlist, and privacy requests.',
  path: '/account'
}) as Metadata;

export default function AccountPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <AccountClient />
    </main>
  );
}
