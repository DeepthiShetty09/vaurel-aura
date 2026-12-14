import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const SIZE_CLASS_MAP = {
  '2ml': 'vial-2ml',
  '6ml': 'rollon-6ml',
  '10ml': 'mini-10ml',
  '12ml': 'rollon-12ml',
  '10g': 'balm-10g',
  '15g': 'balm-15g',
  '20g': 'balm-20g',
  '30ml': 'size-30ml',
  '50ml': 'size-50ml',
  '100ml': 'size-100ml',
  '200ml': 'mist-200ml',
  '5x2ml': 'discovery-set',
  '6x2ml': 'discovery-set',
  '3x10ml': 'discovery-set',
  '2x50ml': 'discovery-set',
  '5x10ml': 'discovery-set',
};

function normalizeLocalFallbackUrl(src) {
  if (!src || typeof src !== 'string') return null;
  if (!src.startsWith('/images/products/')) return null;
  let fixed = src
    .replace('/images/products/vaurel-aura-vaurel-aura-', '/images/products/vaurel-aura-')
    .replace(/-cap-(on|off)\.jpg$/i, '.jpg');
  return fixed !== src ? fixed : null;
}

/**
 * Reusable luxury ProductImage component:
 * - Always renders with object-fit: contain and 4:5 aspect ratio (never crops bottles)
 * - Supports dynamic size-based scaling classes (.mini-10ml -> .size-100ml, roll-ons, mists)
 * - Auto-heals stale legacy DB/Cart image URLs to clean {slug}-{size}.jpg assets before falling back
 * - Descriptive alt text ("VAUREL AURA [Product Name] [Size]")
 */
export default function ProductImage({
  src,
  fallbackSrc = '/images/products/vaurel-aura-fallback.jpg',
  productName = 'Signature Fragrance',
  sizeLabel = '',
  alt = '',
  variant = 'light',
  className = '',
  frameClassName = '',
  disableScaling = false,
}) {
  const initialSrc = normalizeLocalFallbackUrl(src) || src;
  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(normalizeLocalFallbackUrl(src) || src);
    setFailed(false);
  }, [src]);

  function handleImgError() {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setFailed(true);
  }

  const normalizedSize = String(sizeLabel || '').trim().toLowerCase();
  const isRollOn = String(productName || '').toLowerCase().includes('roll-on');
  const sizeClass = !disableScaling
    ? normalizedSize === '10ml' && isRollOn
      ? 'rollon-10ml'
      : SIZE_CLASS_MAP[normalizedSize] || ''
    : '';
  const isDark = variant === 'dark';

  const hasBrandPrefix = String(productName || '')
    .trim()
    .toUpperCase()
    .startsWith('VAUREL AURA');
  const altText =
    alt ||
    [hasBrandPrefix ? '' : 'VAUREL AURA', productName, sizeLabel]
      .filter(Boolean)
      .join(' ');

  if (!currentSrc || failed) {
    return (
      <div
        className={`product-image-frame ${isDark ? 'dark' : ''} ${frameClassName}`}
        role="img"
        aria-label={altText}
      >
        <div className="flex flex-col items-center justify-center px-3 text-center">
          <Sparkles
            className={`h-5 w-5 mb-1.5 ${
              isDark ? 'text-gold' : 'text-gold-hover'
            }`}
            strokeWidth={1.5}
          />
          <span
            className={`font-serif text-xs font-semibold tracking-wider uppercase ${
              isDark ? 'text-ink-on-dark' : 'text-ink-primary'
            }`}
          >
            VAUREL AURA
          </span>
          <span
            className={`mt-0.5 text-[10px] line-clamp-2 ${
              isDark ? 'text-ink-on-dark-muted' : 'text-ink-muted'
            }`}
          >
            {productName}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`product-image-frame ${isDark ? 'dark' : ''} ${frameClassName}`}
    >
      <img
        src={currentSrc}
        srcSet={`${currentSrc} 1x, ${currentSrc} 2x`}
        sizes="(max-width: 768px) 50vw, 33vw"
        alt={altText}
        loading="lazy"
        decoding="async"
        onError={handleImgError}
        className={`product-image ${isDark ? 'dark' : ''} ${sizeClass} ${className}`}
      />
    </div>
  );
}
