import React from 'react';

interface BrandLogoProps {
  /**
   * `compact` — w pasku nagłówka obok tytułu,
   * `standalone` — samodzielne logo na ekranach bez tytułu w nagłówku.
   */
  variant?: 'compact' | 'standalone';
  /** Dotychczasowa klasa ekranu — zachowuje wygląd w wersji A. */
  className?: string;
  as?: 'span' | 'div';
  ariaLabel?: string;
}

/**
 * Neutralne logo „M”. W wersji B rozmiar ujednolica klasa `brand-logo--{variant}` (kioskB.css).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'compact', className, as: Tag = 'span', ariaLabel }) => (
  <Tag
    className={[className, 'brand-logo', `brand-logo--${variant}`].filter(Boolean).join(' ')}
    aria-label={ariaLabel}
  >
    M
  </Tag>
);
