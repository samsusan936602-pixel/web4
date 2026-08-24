import type { CSSProperties } from 'react';

type ProductMediaProps = {
  src: string;
  alt: string;
  imagePosition?: string;
  backgroundSize?: string;
  className?: string;
};

export default function ProductMedia({ src, alt, imagePosition = 'center', backgroundSize = 'cover', className = '' }: ProductMediaProps) {
  const isCatalogProduct = src.includes('/images/products/real/');
  const displaySize = isCatalogProduct && backgroundSize === 'cover' ? 'contain' : backgroundSize;
  const imageStyle: CSSProperties = {
    backgroundImage: `url(${src})`,
    backgroundPosition: imagePosition,
    backgroundSize: displaySize
  };

  return (
    <span className={`product-media ${className}`} role="img" aria-label={alt}>
      <span className="product-media-stage" aria-hidden="true" />
      <span className="product-media-image" aria-hidden="true" style={imageStyle} />
      <span className="sr-only">{alt}</span>
    </span>
  );
}
