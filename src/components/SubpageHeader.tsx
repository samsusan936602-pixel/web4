import { Search, ShoppingBag, Sparkles, UserRound } from 'lucide-react';
import { brand, categoryLandings, categoryPath } from '@/lib/catalog.mjs';

export default function SubpageHeader() {
  return (
    <header className="subpage-header">
      <a className="subpage-brand" href="/" aria-label={`${brand.name} home`}>
        {brand.name}
        <Sparkles size={18} />
      </a>
      <nav className="subpage-nav" aria-label="Product categories">
        {categoryLandings.map((category) => (
          <a key={category.slug} href={categoryPath(category.slug)}>
            {category.label}
          </a>
        ))}
        <a href="/help">Help</a>
        <a href="/contact">Contact</a>
        <a href="/returns">Returns</a>
      </nav>
      <div className="subpage-actions">
        <a className="subpage-action" href="/#shop" aria-label="Search products">
          <Search size={17} />
        </a>
        <a className="subpage-action" href="/account" aria-label="Account">
          <UserRound size={17} />
        </a>
        <a className="subpage-action" href="/checkout" aria-label="Checkout">
          <ShoppingBag size={17} />
        </a>
      </div>
    </header>
  );
}
