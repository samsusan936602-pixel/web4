import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PolicyActionClient from '@/components/PolicyActionClient';
import SubpageHeader from '@/components/SubpageHeader';
import { policies } from '@/lib/catalog.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = policies.find((item) => item.slug === slug);
  if (!policy) return {};
  return baseMetadata({
    title: policy.title,
    description: policy.summary,
    path: `/policies/${policy.slug}`
  }) as Metadata;
}

function sectionId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policies.find((item) => item.slug === slug);
  if (!policy) notFound();

  return (
    <main className="policy-page">
      <SubpageHeader />
      <header className="policy-hero">
        <div className="policy-hero-grid">
          <div>
            <span>{policy.category}</span>
            <h1>{policy.title}</h1>
            <p>{policy.summary}</p>
          </div>
          <aside className="policy-summary-card">
            <span>At a glance</span>
            <strong>{policy.sections.length} sections</strong>
            <p>Review the current storefront policy sections below. Final legal review is required before real commerce is enabled.</p>
          </aside>
        </div>
        <div className="policy-meta">{policy.meta.map((item: string) => <span key={item}>{item}</span>)}</div>
      </header>
      <div className="policy-layout">
        <aside className="policy-index" aria-label="Policy section index">
          <strong>On this page</strong>
          {policy.sections.map((section: { heading: string }) => <a key={section.heading} href={`#${sectionId(section.heading)}`}>{section.heading}</a>)}
          <a href="#policy-action">Action center</a>
        </aside>
        <div className="policy-content">
          <div className="policy-support-note">
            <strong>Need help?</strong>
            <p>Use the action center or contact page for browser-only requests while the storefront remains static. No form on this page transmits personal information.</p>
          </div>
          <div className="policy-sections">
            {policy.sections.map((section: { heading: string; body: string; items?: string[] }) => (
              <section key={section.heading} id={sectionId(section.heading)}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
                {section.items ? <ul>{section.items.map((item: string) => <li key={item}>{item}</li>)}</ul> : null}
              </section>
            ))}
          </div>
          <div id="policy-action">
            <PolicyActionClient slug={policy.slug} />
          </div>
        </div>
      </div>
    </main>
  );
}
