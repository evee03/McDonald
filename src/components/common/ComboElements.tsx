import React from 'react';
import type { Product } from '../../data/products';
import { useT } from '../../i18n';
import type { ConfiguredCombo } from '../../store/kioskStore';
import { IngredientIcon } from './IngredientIcon';
import { ProductVisual } from './ProductVisual';
import { VisualIcon } from './VisualIcon';

interface ComboElement {
  key: string;
  visual: React.ReactNode;
  label: string;
}

/**
 * Lista elementów zestawu w stałej kolejności: produkt, dodatek, sos, napój, extra.
 * „Nie, dziękuję” w kroku extra nie jest elementem zestawu, więc jest pomijane.
 */
const getComboElements = (product: Product, combo: ConfiguredCombo): ComboElement[] => {
  const empty = <span>—</span>;
  const elements: ComboElement[] = [
    { key: 'product', visual: <ProductVisual product={product} />, label: product.name },
    {
      key: 'side',
      visual: combo.side === 'frytki'
        ? <VisualIcon kind="fries" label="Frytki" />
        : combo.side === 'salatka'
          ? <IngredientIcon id="salad" label="Sałatka" />
          : empty,
      label: combo.side === 'frytki' ? 'Frytki' : combo.side === 'salatka' ? 'Sałatka' : 'Nie wybrano',
    },
    {
      key: 'sauce',
      visual: combo.sauce ? <IngredientIcon id={combo.sauce.id} label={combo.sauce.name} /> : empty,
      label: combo.sauce?.name ?? 'Nie wybrano',
    },
    {
      key: 'drink',
      visual: combo.drink
        ? <VisualIcon kind={combo.drink.image} label={combo.drink.name} photoKey={combo.drink.id} />
        : empty,
      label: combo.drink?.name ?? 'Nie wybrano',
    },
  ];

  if (combo.extra && combo.extra.id !== 'no-thanks') {
    elements.push({
      key: 'extra',
      visual: <VisualIcon kind={combo.extra.image} label={combo.extra.name} />,
      label: combo.extra.name,
    });
  }

  return elements;
};

interface ComboElementsProps {
  product: Product;
  combo: ConfiguredCombo;
  /** `cart` — siatka w rozwiniętej pozycji koszyka, `chips` — kafelki w oknie „Dodano do zamówienia”. */
  variant: 'cart' | 'chips';
}

const classNamesByVariant = {
  cart: { root: 'combo-elements-preview-grid', item: 'preview-sub-box', icon: 'preview-icon', label: 'preview-label' },
  chips: { root: 'added-combo-elements-grid-b', item: 'added-element-chip-b', icon: 'added-chip-icon', label: 'added-chip-label' },
} as const;

/** Wspólny podgląd elementów zestawu (wersja B). */
export const ComboElements: React.FC<ComboElementsProps> = ({ product, combo, variant }) => {
  const t = useT();
  const cls = classNamesByVariant[variant];
  const IconTag = variant === 'cart' ? 'span' : 'div';

  return (
    <div className={cls.root} aria-label={t('Elementy zestawu')}>
      {getComboElements(product, combo).map((element) => (
        <div key={element.key} className={cls.item}>
          <IconTag className={cls.icon}>{element.visual}</IconTag>
          <span className={cls.label}>{t(element.label)}</span>
        </div>
      ))}
    </div>
  );
};
