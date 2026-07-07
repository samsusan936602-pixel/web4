import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import ReturnRequestClient from '@/components/ReturnRequestClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Returns',
  description: 'Start a browser-only static return request for AURELIA LABS order reviews.',
  path: '/returns'
}) as Metadata;

export default function ReturnsPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <ReturnRequestClient />
    </main>
  );
}
