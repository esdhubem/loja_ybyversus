import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { siteConfig } from '../config/site';
import type { CartItem, ColorOption, Product, ProductVariant, SizeOption } from '../types';

export interface SelectedProductOptions {
  color?: ColorOption;
  size?: SizeOption;
  variant?: ProductVariant;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  lastAddedToast: string | null;
  addItem: (product: Product, options?: SelectedProductOptions, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  dismissToast: () => void;
}

function buildSelectionDetails(product: Product, options?: SelectedProductOptions) {
  const color = options?.color ?? product.colorOptions?.[0];
  const size = options?.size ?? product.sizeOptions?.[0];
  const variant = options?.variant ?? product.variants?.[0];

  const keyParts = [product.id];
  const labelParts: string[] = [];

  if (color) {
    keyParts.push(`c:${color.id}`);
    labelParts.push(`${product.colorOptionLabel ?? 'Cor'}: ${color.name}`);
  }
  if (size) {
    keyParts.push(`s:${size.id}`);
    labelParts.push(`${product.sizeOptionLabel ?? 'Tam'}: ${size.label}`);
  }
  if (!color && !size && variant) {
    keyParts.push(`v:${variant.id}`);
    labelParts.push(variant.label);
  }

  const priceDelta = (size?.priceDelta ?? 0) + (variant?.priceDelta ?? 0);
  const maxStock = size?.stock ?? variant?.stock ?? product.stock;

  return {
    key: keyParts.join('::'),
    variantId: keyParts.slice(1).join('__') || undefined,
    variantLabel: labelParts.length > 0 ? labelParts.join(' · ') : undefined,
    colorName: color?.name,
    colorHex: color?.hex,
    sizeLabel: size?.label,
    unitPrice: product.price + priceDelta,
    maxStock,
    image: color?.image || product.images[0],
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      lastAddedToast: null,

      addItem: (product, options, quantity = 1) => {
        const details = buildSelectionDetails(product, options);
        const currentItems = get().items;
        const existing = currentItems.find((item) => item.key === details.key);

        if (existing) {
          const nextQuantity = Math.min(existing.quantity + quantity, details.maxStock);
          set({
            items: currentItems.map((item) =>
              item.key === details.key ? { ...item, quantity: nextQuantity } : item
            ),
            lastAddedToast: `${product.title} atualizado na sacola`,
          });
        } else {
          const newItem: CartItem = {
            key: details.key,
            productId: product.id,
            slug: product.slug,
            title: product.title,
            image: details.image,
            unitPrice: details.unitPrice,
            currency: product.currency,
            quantity: Math.min(quantity, details.maxStock),
            variantId: details.variantId,
            variantLabel: details.variantLabel,
            colorName: details.colorName,
            colorHex: details.colorHex,
            sizeLabel: details.sizeLabel,
            maxStock: details.maxStock,
          };
          set({
            items: [...currentItems, newItem],
            lastAddedToast: `${product.title} adicionado à sacola`,
          });
        }
      },

      removeItem: (key) => {
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        }));
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          get().removeItem(key);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(quantity, item.maxStock) }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
      dismissToast: () => set({ lastAddedToast: null }),
    }),
    {
      name: 'yby-versus-cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function calculateCartTotals(items: CartItem[], paymentMethod: 'pix' | 'card' = 'pix') {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const freeShippingRemaining = Math.max(0, siteConfig.freeShippingThreshold - subtotal);
  const shippingCost =
    subtotal === 0 || subtotal >= siteConfig.freeShippingThreshold
      ? 0
      : siteConfig.defaultShippingCost;
  const discount =
    paymentMethod === 'pix' ? subtotal * (siteConfig.pixDiscountPercent / 100) : 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  return {
    itemCount,
    subtotal,
    shippingCost,
    freeShippingRemaining,
    discount,
    total,
  };
}
