import React from 'react';
import { formatCurrency } from '../config/site';
import type { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  categoryLabel: string;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  categoryLabel,
  onSelect,
  onQuickAdd,
}) => {
  const hasDiscount =
    typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.price;
  const outOfStock = product.stock <= 0;
  const colors = product.colorOptions ?? [];
  const sizes = product.sizeOptions ?? [];

  return (
    <article className="group flex flex-col bg-white border border-zinc-200 rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F4F2] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900"
      >
        <ProductVisual
          src={product.images[0]}
          alt={product.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-500 font-medium truncate">
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{outOfStock ? 'Esgotado' : `${product.stock} un.`}</span>
          </div>

          {colors.length > 0 && (
            <div className="flex items-center gap-1 shrink-0" aria-label="Cores disponíveis">
              {colors.slice(0, 4).map((color) => (
                <span
                  key={color.id}
                  title={color.name}
                  className="w-3 h-3 rounded-full border border-zinc-300"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1.5 text-left cursor-pointer focus-visible:outline-none"
        >
          <h3 className="text-base font-semibold text-zinc-900 group-hover:text-zinc-700 transition-colors line-clamp-1">
            {product.title}
          </h3>
        </button>

        <p className="mt-1 text-sm text-zinc-600 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        {sizes.length > 0 && (
          <p className="mt-2.5 text-[11px] text-zinc-500 truncate">
            {product.sizeOptionLabel ?? 'Opções'}:{' '}
            <span className="text-zinc-700 font-medium">
              {sizes.map((s) => s.label).join(' · ')}
            </span>
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-zinc-100">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-zinc-900 tabular-nums">
              {formatCurrency(product.price, product.currency)}
            </span>
            {hasDiscount && product.compareAtPrice && (
              <span className="text-xs text-zinc-400 line-through tabular-nums">
                {formatCurrency(product.compareAtPrice, product.currency)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onSelect(product)}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-300 text-zinc-900 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {outOfStock ? 'Indisponível' : 'Ver opções'}
          </button>
        </div>
      </div>
    </article>
  );
};
