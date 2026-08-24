import type { Metadata } from 'next';
import './globals.css';
import { brand } from '@/lib/catalog.mjs';
import { absoluteUrl, baseMetadata, siteUrl } from '@/lib/site.mjs';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...baseMetadata({ description: brand.tagline })
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.name,
    legalName: brand.legalName,
    url: siteUrl,
    logo: absoluteUrl('/images/hero-clinical.png'),
    areaServed: brand.market,
    telephone: brand.phoneNumber,
    address: {
      '@type': 'PostalAddress',
      ...brand.legalAddress
    }
  };
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brand.name,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </body>
    </html>
  );
}
