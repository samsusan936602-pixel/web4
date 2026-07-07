import type { Metadata } from 'next';
import SubpageHeader from '@/components/SubpageHeader';
import { ingredientGlossary } from '@/lib/content.mjs';
import { baseMetadata } from '@/lib/site.mjs';

export const metadata: Metadata = baseMetadata({
  title: 'Ingredient Glossary',
  description: 'A cosmetic ingredient glossary for comparing INCI names, texture roles, and skin-feel signals across the catalog.',
  path: '/ingredients'
}) as Metadata;

export default function IngredientsIndexPage() {
  return (
    <main className="editorial-page">
      <SubpageHeader />
      <header className="editorial-hero">
        <div>
          <span>Ingredient glossary</span>
          <h1>INCI signals, translated into shopper-friendly texture language.</h1>
          <p>Use the glossary to compare ingredient roles, skin-feel cues, guide links, and catalog products without turning cosmetic copy into stronger claims.</p>
        </div>
        <aside className="editorial-hero-panel">
          <span>Glossary</span>
          <strong>{ingredientGlossary.length} ingredient notes</strong>
          <p>Each entry connects ingredient names to products, guides, and cosmetic role language.</p>
        </aside>
      </header>
      <section className="ingredient-index-grid" aria-label="Ingredient glossary">
        {ingredientGlossary.map((ingredient) => (
          <a href={`/ingredients/${ingredient.slug}`} key={ingredient.slug}>
            <span>{ingredient.inci}</span>
            <strong>{ingredient.name}</strong>
            <p>{ingredient.summary}</p>
            <div>{ingredient.skinFeel.map((item: string) => <em key={item}>{item}</em>)}</div>
          </a>
        ))}
      </section>
    </main>
  );
}
