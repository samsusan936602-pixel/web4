import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductMedia from '@/components/ProductMedia';
import SubpageHeader from '@/components/SubpageHeader';
import {
  getGuideBySlug,
  guideCategoryLinks,
  guideIngredientLinks,
  guideProductLinks,
  guides
} from '@/lib/content.mjs';
import { formatPrice } from '@/lib/catalog.mjs';
import { absoluteUrl, baseMetadata } from '@/lib/site.mjs';

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return baseMetadata({
    title: guide.title,
    description: guide.summary,
    path: `/guides/${guide.slug}`,
    type: 'article'
  }) as Metadata;
}

function sectionId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();
  const categories = guideCategoryLinks(guide);
  const ingredients = guideIngredientLinks(guide);
  const guideProducts = guideProductLinks(guide);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.summary,
    mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
    publisher: { '@type': 'Organization', name: 'ORSC MAKEYON' }
  };

  return (
    <main className="editorial-page">
      <SubpageHeader />
      <article className="guide-detail">
        <header className="editorial-hero detail-editorial-hero">
          <div>
            <span>{guide.kind} guide</span>
            <h1>{guide.title}</h1>
            <p>{guide.summary}</p>
            <div className="editorial-chip-row">
              {categories.map((category: any) => <a href={`/categories/${category.slug}`} key={category.slug}>{category.label}</a>)}
            </div>
          </div>
          <aside className="editorial-hero-panel">
            <span>On this page</span>
            {guide.sections.map((section: any) => <a key={section.heading} href={`#${sectionId(section.heading)}`}>{section.heading}</a>)}
          </aside>
        </header>

        <div className="editorial-layout">
          <div className="editorial-content">
            {guide.sections.map((section: any) => (
              <section key={section.heading} id={sectionId(section.heading)}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
              </section>
            ))}
          </div>
          <aside className="editorial-aside">
            <div>
              <span>Ingredient glossary</span>
              {ingredients.map((ingredient: any) => <a href={`/ingredients/${ingredient.slug}`} key={ingredient.slug}>{ingredient.name}</a>)}
            </div>
          </aside>
        </div>

        <section className="editorial-products" aria-label="Products in this guide">
          <div>
            <h2>Shop the guide</h2>
            <p>Selections from the current edit, linked back to PDPs with full INCI, brand, size, and texture context.</p>
          </div>
          <div className="editorial-product-grid">
            {guideProducts.map((product: any) => (
              <a href={`/products/${product.slug}`} key={product.id}>
                <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                <span><strong>{product.title}</strong><em>{product.category} / {formatPrice(product.price)}</em></span>
              </a>
            ))}
          </div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
    </main>
  );
}
