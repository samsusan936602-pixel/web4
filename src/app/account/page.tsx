import type { Metadata } from 'next';
import AccountClient from '@/components/AccountClient';
import SubpageHeader from '@/components/SubpageHeader';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Account',
  description: 'Sign in, create an account, review saved products, addresses, orders, returns, and privacy requests for the static AURELIA LABS storefront.',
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
