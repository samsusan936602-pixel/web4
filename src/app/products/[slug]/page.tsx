import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import SubpageHeader from '@/components/SubpageHeader';
import { getProductBySlug, products, publicProductForStructuredData } from '@/lib/catalog.mjs';
import { absoluteUrl, baseMetadata } from '@/lib/site.mjs';

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return baseMetadata({
    title: product.title,
    description: product.description,
    path: `/products/${product.slug}`,
    image: product.image,
    type: 'website'
  }) as Metadata;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const publicProduct = publicProductForStructuredData(product);
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    ...publicProduct,
    image: publicProduct.image.map((image: string) => absoluteUrl(image)),
    offers: publicProduct.offers.map((offer: { [key: string]: string | number }) => ({
      ...offer,
      url: absoluteUrl(`/products/${product.slug}`)
    }))
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: product.category, item: absoluteUrl(`/categories/${product.category.toLowerCase().replace(/\s+/g, '-')}`) },
      { '@type': 'ListItem', position: 3, name: product.title, item: absoluteUrl(`/products/${product.slug}`) }
    ]
  };

  return (
    <>
      <SubpageHeader />
      <ProductDetailClient product={product} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
    </>
  );
}
