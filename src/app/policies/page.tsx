import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import { policies } from '@/lib/catalog.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Policy Center',
  description: 'Store policies, privacy choices, California notices, product safety, and customer support routes.',
  path: '/policies'
}) as Metadata;

export default function PoliciesIndexPage() {
  return (
    <main className="policy-page">
      <SubpageHeader />
      <header className="policy-hero">
        <span>Policy center</span>
        <h1>Store policies, privacy, and product safety.</h1>
        <p>All customer-facing policy routes are visible before the storefront connects live payment, account, and support services.</p>
      </header>
      <section className="policy-index-grid" aria-label="Policy center">
        {policies.map((policy) => (
          <a href={`/policies/${policy.slug}`} key={policy.slug}>
            <span>{policy.category}</span>
            <strong>{policy.title}</strong>
            <p>{policy.summary}</p>
          </a>
        ))}
      </section>
    </main>
  );
}
