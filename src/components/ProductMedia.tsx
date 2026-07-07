import type { CSSProperties } from 'react';

type ProductMediaProps = {
  src: string;
  alt: string;
  imagePosition?: string;
  backgroundSize?: string;
  className?: string;
};

export default function ProductMedia({ src, alt, imagePosition = 'center', backgroundSize = 'cover', className = '' }: ProductMediaProps) {
  const isCatalogProduct = src.includes('/images/products/open-beauty-facts/');
  const displaySize = isCatalogProduct && backgroundSize === 'cover' ? 'contain' : backgroundSize;
  const style: CSSProperties = {
    backgroundImage: `url(${src})`,
    backgroundPosition: imagePosition,
    backgroundSize: displaySize
  };

  return (
    <span className={`product-media ${className}`} role="img" aria-label={alt} style={style}>
      <span className="sr-only">{alt}</span>
    </span>
  );
}
