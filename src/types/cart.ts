export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  unitPrice: number;
  currency: string;
  quantity: number;
  variantId?: string;
  variantLabel?: string;
  colorName?: string;
  colorHex?: string;
  sizeLabel?: string;
  maxStock: number;
}
