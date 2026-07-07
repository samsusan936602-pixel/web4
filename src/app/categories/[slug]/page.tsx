import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CategoryProductGridClient from '@/components/CategoryProductGridClient';
import ProductMedia from '@/components/ProductMedia';
import SubpageHeader from '@/components/SubpageHeader';
import { categoryLandings, formatPrice, getCategoryBySlug, getProductsByCategory } from '@/lib/catalog.mjs';
import { categoryGuides } from '@/lib/content.mjs';
import { absoluteUrl, baseMetadata } from '@/lib/site.mjs';

export function generateStaticParams() {
  return categoryLandings.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  return baseMetadata({
    title: category.label,
    description: category.summary,
    path: `/categories/${category.slug}`
  }) as Metadata;
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();
  const categoryProducts = getProductsByCategory(category.label);
  const featured = categoryProducts[0];
  const guides = categoryGuides(category.slug);
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: category.label, item: absoluteUrl(`/categories/${category.slug}`) }
    ]
  };

  return (
    <main className="category-page">
      <SubpageHeader />
      <section className="category-hero">
        <div>
          <span>Category</span>
          <h1>{category.label}</h1>
          <p>{category.summary}</p>
          <a className="primary" href="#category-products">Shop {category.label}</a>
        </div>
        {featured ? (
          <a className="category-hero-card" href={`/products/${featured.slug}`}>
            <ProductMedia src={featured.image} alt={featured.title} imagePosition={featured.imagePosition} backgroundSize={featured.imageSize} className="category-hero-media" />
            <strong>{featured.title}</strong>
            <span>{formatPrice(featured.price)}</span>
          </a>
        ) : null}
      </section>
      {guides.length ? (
        <section className="category-guide-band" aria-label={`${category.label} guides`}>
          <div>
            <span>Category guide</span>
            <h2>Shop {category.label.toLowerCase()} by texture, routine step, and finish.</h2>
            <p>Use the short guide before filtering the shelf. The category stays commerce-first while giving enough context to compare products calmly.</p>
          </div>
          <div className="category-guide-list">
            {guides.slice(0, 3).map((guide) => (
              <a href={`/guides/${guide.slug}`} key={guide.slug}>
                <strong>{guide.title}</strong>
                <span>{guide.summary}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}
      <CategoryProductGridClient category={category} initialProducts={categoryProducts} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
    </main>
  );
}
