import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import SupportFormClient from '@/components/SupportFormClient';
import { brand } from '@/lib/catalog.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Contact',
  description: 'Contact ORSC MAKEYON support for product, order, returns, privacy, accessibility, product quality, or rights-related requests.',
  path: '/contact'
}) as Metadata;

export default function ContactPage() {
  return (
    <main className="commerce-page">
      <SubpageHeader />
      <section className="company-information" aria-labelledby="company-information-title">
        <div className="company-information-heading">
          <span className="contract-label">Business identity</span>
          <h1 id="company-information-title">Company information</h1>
          <p>Verified business details for customer care and legal correspondence.</p>
        </div>
        <dl className="company-information-grid">
          <div><dt>Brand</dt><dd>{brand.name}</dd></div>
          <div><dt>Legal name</dt><dd>{brand.legalName}</dd></div>
          <div><dt>Entity ID</dt><dd>{brand.entityId}</dd></div>
          <div><dt>Entity type</dt><dd>{brand.entityType}</dd></div>
          <div><dt>Jurisdiction</dt><dd>{brand.jurisdiction}</dd></div>
          <div><dt>Legal business address</dt><dd>{brand.mailingAddress}</dd></div>
          <div><dt>Customer care</dt><dd><a href="tel:+18602135468">{brand.phoneNumber}</a></dd></div>
          <div><dt>Support email</dt><dd><a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a></dd></div>
        </dl>
      </section>
      <SupportFormClient />
    </main>
  );
}
