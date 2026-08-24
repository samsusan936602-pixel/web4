import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import ReturnRequestClient from '@/components/ReturnRequestClient';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Returns',
  description: 'Start a return request for an ORSC MAKEYON order.',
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
