import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import SupportFormClient from '@/components/SupportFormClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Contact',
  description: 'Contact AURELIA LABS support with a browser-only static support request.',
  path: '/contact'
}) as Metadata;

export default function ContactPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <SupportFormClient />
    </main>
  );
}
