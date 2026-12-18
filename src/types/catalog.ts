import { z } from 'zod';

export const ProductTypeSchema = z.enum([
  'apparel-women',
  'apparel-men',
  'electronics',
  'natural',
  'footwear',
]);

export const SourceMetaSchema = z.object({
  provider: z.string(),
  externalId: z.string().optional(),
  lastSyncedAt: z.string().optional(),
});

export const ProductVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  priceDelta: z.number().default(0),
  stock: z.number().int().nonnegative(),
});

export const ColorOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  hex: z.string(),
  image: z.string().optional(),
});

export const SizeOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  stock: z.number().int().nonnegative(),
  priceDelta: z.number().default(0),
});

export const ProductSpecSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const SizeGuideRowSchema = z.object({
  size: z.string(),
  measurements: z.string(),
});

export const ProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  shortDescription: z.string(),
  descriptionMarkdown: z.string(),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().optional(),
  currency: z.string().default('BRL'),
  category: z.string(),
  productType: ProductTypeSchema.optional(),
  tags: z.array(z.string()).default([]),
  images: z.array(z.string()).min(1),
  stock: z.number().int().nonnegative(),
  active: z.boolean().default(true),
  colorOptionLabel: z.string().optional(),
  colorOptions: z.array(ColorOptionSchema).optional(),
  sizeOptionLabel: z.string().optional(),
  sizeOptions: z.array(SizeOptionSchema).optional(),
  sizeGuide: z.array(SizeGuideRowSchema).optional(),
  specs: z.array(ProductSpecSchema).optional(),
  highlights: z.array(z.string()).optional(),
  variants: z.array(ProductVariantSchema).optional(),
  sourceMeta: SourceMetaSchema.optional(),
});

export const CategorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  shortLabel: z.string().optional(),
  description: z.string().optional(),
  heroImage: z.string().optional(),
  productType: ProductTypeSchema.optional(),
});

export const CatalogPayloadSchema = z.object({
  version: z.string().optional(),
  updatedAt: z.string().optional(),
  categories: z.array(CategorySchema),
  products: z.array(ProductSchema),
});

export type ProductType = z.infer<typeof ProductTypeSchema>;
export type SourceMeta = z.infer<typeof SourceMetaSchema>;
export type ProductVariant = z.infer<typeof ProductVariantSchema>;
export type ColorOption = z.infer<typeof ColorOptionSchema>;
export type SizeOption = z.infer<typeof SizeOptionSchema>;
export type ProductSpec = z.infer<typeof ProductSpecSchema>;
export type SizeGuideRow = z.infer<typeof SizeGuideRowSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type CatalogPayload = z.infer<typeof CatalogPayloadSchema>;
