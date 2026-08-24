import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import { guides, guideCategoryLinks, guideIngredientLinks } from '@/lib/content.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Guides',
  description: 'Routine, category, and ingredient guides for shopping beauty by texture, INCI, and skin-feel signals.',
  path: '/guides'
}) as Metadata;

export default function GuidesIndexPage() {
  const featured = guides[0];
  return (
    <main className="editorial-page">
      <SubpageHeader />
      <header className="editorial-hero">
        <div>
          <span>Guides</span>
          <h1>Routine and category notes for the beauty edit.</h1>
          <p>Short guides connect cleanser, serum, moisturizer, body, scalp, and deodorant products back to cosmetic language, INCI visibility, and texture-led discovery.</p>
          <a className="primary" href={`/guides/${featured.slug}`}>Start with the routine map</a>
        </div>
        <aside className="editorial-hero-panel">
          <span>Guide library</span>
          <strong>{guides.length} guides</strong>
          <p>Each guide links back to categories, ingredient glossary entries, and products in the current edit.</p>
        </aside>
      </header>

      <section className="guide-index-grid" aria-label="ORSC MAKEYON guide library">
        {guides.map((guide) => (
          <a href={`/guides/${guide.slug}`} key={guide.slug} className="guide-card">
            <span>{guide.kind}</span>
            <strong>{guide.title}</strong>
            <p>{guide.summary}</p>
            <div>
              {guideCategoryLinks(guide).slice(0, 3).map((category: any) => <em key={category.slug}>{category.label}</em>)}
              {guideIngredientLinks(guide).slice(0, 2).map((ingredient: any) => <em key={ingredient.slug}>{ingredient.name}</em>)}
            </div>
          </a>
        ))}
      </section>
    </main>
  );
}
