import React from 'react';
import type { Product } from '../../data/products';
import { IngredientIcon } from './IngredientIcon';
import { VisualIcon } from './VisualIcon';

/** Grafika produktu: sosy mają własne ikony składników, pozostałe produkty — VisualIcon. */
export const ProductVisual: React.FC<{ product: Product }> = ({ product }) =>
  product.id.startsWith('sauce-')
    ? <IngredientIcon id={product.id} label={product.name} />
    : <VisualIcon kind={product.image} label={product.name} photoKey={product.id} />;
