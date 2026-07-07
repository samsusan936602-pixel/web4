import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductMedia from '@/components/ProductMedia';
import SubpageHeader from '@/components/SubpageHeader';
import {
  getIngredientBySlug,
  ingredientGlossary,
  ingredientGuideLinks,
  ingredientProductLinks
} from '@/lib/content.mjs';
import { formatPrice } from '@/lib/catalog.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export function generateStaticParams() {
  return ingredientGlossary.map((ingredient) => ({ slug: ingredient.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);
  if (!ingredient) return {};
  return baseMetadata({
    title: ingredient.name,
    description: ingredient.summary,
    path: `/ingredients/${ingredient.slug}`,
    type: 'article'
  }) as Metadata;
}

export default async function IngredientDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ingredient = getIngredientBySlug(slug);
  if (!ingredient) notFound();
  const linkedGuides = ingredientGuideLinks(ingredient);
  const linkedProducts = ingredientProductLinks(ingredient);

  return (
    <main className="editorial-page">
      <SubpageHeader />
      <article className="ingredient-detail">
        <header className="editorial-hero detail-editorial-hero">
          <div>
            <span>{ingredient.inci}</span>
            <h1>{ingredient.name}</h1>
            <p>{ingredient.summary}</p>
            <div className="editorial-chip-row">
              {ingredient.skinFeel.map((item: string) => <span key={item}>{item}</span>)}
            </div>
          </div>
          <aside className="editorial-hero-panel">
            <span>Cosmetic role</span>
            <strong>{ingredient.cosmeticRole}</strong>
            <p>{ingredient.editorialNote}</p>
          </aside>
        </header>

        <section className="editorial-layout ingredient-story">
          <div className="editorial-content">
            <section>
              <h2>How it reads in the edit</h2>
              <p>{ingredient.editorialNote}</p>
            </section>
            <section>
              <h2>Where to use it</h2>
              <p>Compare this ingredient through the full product context: category, format, scent, directions, warnings, brand, and the complete INCI list on each PDP.</p>
            </section>
          </div>
          <aside className="editorial-aside">
            <div>
              <span>Related guides</span>
              {linkedGuides.map((guide: any) => <a href={`/guides/${guide.slug}`} key={guide.slug}>{guide.title}</a>)}
            </div>
          </aside>
        </section>

        <section className="editorial-products" aria-label={`Products featuring ${ingredient.name}`}>
          <div>
            <h2>Products to compare</h2>
            <p>Linked products keep brand identity, size, format, and texture cues visible on PDPs.</p>
          </div>
          <div className="editorial-product-grid">
            {linkedProducts.map((product: any) => (
              <a href={`/products/${product.slug}`} key={product.id}>
                <ProductMedia src={product.image} alt={product.title} imagePosition={product.imagePosition} backgroundSize={product.imageSize} className="thumb-media" />
                <span><strong>{product.title}</strong><em>{product.category} / {formatPrice(product.price)}</em></span>
              </a>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
