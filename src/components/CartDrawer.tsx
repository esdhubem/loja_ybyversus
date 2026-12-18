import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatCurrency, siteConfig } from '../config/site';
import { calculateCartTotals, useCartStore } from '../store/useCartStore';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout }) => {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isDrawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  if (!isOpen) return null;

  const { subtotal, shippingCost, freeShippingRemaining } = calculateCartTotals(items, 'pix');
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / siteConfig.freeShippingThreshold) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Sacola de compras">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-zinc-200 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-zinc-900" />
            <h2 className="text-base font-semibold text-zinc-900">Sua Sacola</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-md cursor-pointer"
            aria-label="Fechar sacola"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-[#FAFAF9] border-b border-zinc-200">
          <p className="text-xs text-zinc-700">
            {freeShippingRemaining === 0 && subtotal > 0 ? (
              <span className="font-medium text-zinc-900">
                Frete grátis liberado para este pedido.
              </span>
            ) : (
              <span>
                Faltam{' '}
                <strong className="font-semibold tabular-nums">
                  {formatCurrency(freeShippingRemaining)}
                </strong>{' '}
                para frete grátis.
              </span>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full bg-zinc-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-zinc-900 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-zinc-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-zinc-300 stroke-[1.5]" />
              <p className="mt-3 text-sm font-medium text-zinc-900">Sua sacola está vazia</p>
              <p className="mt-1 text-xs text-zinc-500 max-w-[240px]">
                Explore nossas categorias de roupas, sapatos, eletrônicos e produtos naturais.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="py-4 flex gap-4">
                <div className="w-20 h-16 rounded-md overflow-hidden bg-[#F4F4F2] border border-zinc-200 shrink-0">
                  <ProductVisual src={item.image} alt={item.title} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-zinc-900 truncate">{item.title}</h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer shrink-0"
                      aria-label={`Remover ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {item.variantLabel && (
                    <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1.5">
                      {item.colorHex && (
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: item.colorHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{item.variantLabel}</span>
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-zinc-200 rounded-md">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                        aria-label="Diminuir quantidade"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-medium tabular-nums text-zinc-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        className="p-1.5 text-zinc-600 hover:text-zinc-900 disabled:opacity-40 cursor-pointer"
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity, item.currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer footer */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 p-6 bg-[#FAFAF9] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-zinc-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Frete estimado</span>
                <span className="tabular-nums">
                  {shippingCost === 0 ? 'Grátis' : formatCurrency(shippingCost)}
                </span>
              </div>
              <p className="text-xs text-amber-700 pt-1">
                Ganhe {siteConfig.pixDiscountPercent}% de desconto pagando via Pix no checkout.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                closeDrawer();
                onCheckout();
              }}
              className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Finalizar Pedido</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
