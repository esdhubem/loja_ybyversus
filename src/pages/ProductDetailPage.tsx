import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Cpu,
  Footprints,
  Leaf,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Shirt,
  Truck,
} from 'lucide-react';
import { formatCurrency, siteConfig } from '../config/site';
import type { SelectedProductOptions } from '../store/useCartStore';
import type { ColorOption, Product, ProductType, SizeOption } from '../types';
import { MarkdownText } from '../components/MarkdownText';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';

interface ProductDetailPageProps {
  product: Product;
  categoryLabel: string;
  relatedProducts: Product[];
  onBackHome: () => void;
  onOpenCategory: (categorySlug: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, options?: SelectedProductOptions, quantity?: number) => void;
  onBuyNow: (product: Product, options?: SelectedProductOptions, quantity?: number) => void;
}

function getStoreContextByType(productType?: ProductType, categorySlug?: string) {
  const resolved = productType ?? categorySlug;
  switch (resolved) {
    case 'apparel-women':
    case 'roupas-femininas':
      return {
        storeLabel: 'Yby Versus · Moda Feminina',
        icon: Shirt,
        trustLine: 'Troca fácil de tamanho ou cor em até 7 dias após o recebimento.',
        guideTitle: 'Tabela de Medidas Femininas',
      };
    case 'apparel-men':
    case 'roupas-masculinas':
      return {
        storeLabel: 'Yby Versus · Moda Masculina',
        icon: Shirt,
        trustLine: 'Modelagem conferida peça a peça · Troca gratuita de tamanho em 7 dias.',
        guideTitle: 'Tabela de Medidas Masculinas',
      };
    case 'footwear':
    case 'sapatos':
      return {
        storeLabel: 'Yby Versus · Calçados',
        icon: Footprints,
        trustLine: 'Numeração padrão brasileira · Primeira troca de numeração gratuita.',
        guideTitle: 'Guia de Numeração (Palmilha)',
      };
    case 'electronics':
    case 'eletronicos':
      return {
        storeLabel: 'Yby Versus · Tecnologia & Áudio',
        icon: Cpu,
        trustLine: 'Produto testado antes do envio · Garantia de 12 meses contra defeitos.',
        guideTitle: 'Especificações Técnicas',
      };
    case 'natural':
    case 'produtos-naturais':
      return {
        storeLabel: 'Yby Versus · Botânica & Bem-Estar',
        icon: Leaf,
        trustLine: 'Lotes frescos armazenados com controle de luz e temperatura.',
        guideTitle: 'Origem & Composição Natural',
      };
    default:
      return {
        storeLabel: 'Yby Versus · Curadoria',
        icon: ShieldCheck,
        trustLine: 'Garantia e troca facilitada em até 7 dias.',
        guideTitle: 'Detalhes do Produto',
      };
  }
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  categoryLabel,
  relatedProducts,
  onBackHome,
  onOpenCategory,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedColor, setSelectedColor] = useState<ColorOption | undefined>(
    product.colorOptions?.[0]
  );
  const [selectedSize, setSelectedSize] = useState<SizeOption | undefined>(
    product.sizeOptions?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  useEffect(() => {
    setSelectedColor(product.colorOptions?.[0]);
    setSelectedSize(product.sizeOptions?.find((s) => s.stock > 0) ?? product.sizeOptions?.[0]);
    setQuantity(1);
    setShowSizeGuide(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  const context = getStoreContextByType(product.productType, product.category);
  const ContextIcon = context.icon;

  const priceDelta = selectedSize?.priceDelta ?? 0;
  const effectivePrice = Math.max(0, product.price + priceDelta);
  const pixPrice = effectivePrice * (1 - siteConfig.pixDiscountPercent / 100);
  const effectiveStock = selectedSize ? selectedSize.stock : product.stock;
  const hasDiscount =
    typeof product.compareAtPrice === 'number' && product.compareAtPrice > effectivePrice;

  const currentOptions: SelectedProductOptions = {
    color: selectedColor,
    size: selectedSize,
  };

  const handleAdd = () => {
    if (effectiveStock <= 0) return;
    onAddToCart(product, currentOptions, quantity);
  };

  const handleBuyNow = () => {
    if (effectiveStock <= 0) return;
    onBuyNow(product, currentOptions, quantity);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12 pb-24 md:pb-12">
      {/* Breadcrumb tailored to Category */}
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Início</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onOpenCategory(product.category)}
          className="font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
        >
          {categoryLabel}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-zinc-900 font-medium truncate max-w-[240px]">{product.title}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Gallery + Tailored Specs */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-6">
          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F4F4F2] border border-zinc-200">
            <ProductVisual
              src={selectedColor?.image || product.images[0]}
              alt={product.title}
            />
          </div>

          {/* Product-Type Specifications Card */}
          {product.specs && product.specs.length > 0 && (
            <div className="bg-white border border-zinc-200 rounded-lg p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-800">
                <ContextIcon className="w-4 h-4 text-zinc-700" />
                <span>Ficha do Produto ({categoryLabel})</span>
              </div>
              <dl className="mt-4 divide-y divide-zinc-100 text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-zinc-500">{spec.label}</dt>
                    <dd className="text-zinc-900 font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Right Contiguous Sales & Option Selection Module */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-500 font-medium">
            <span>{context.storeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {effectiveStock > 0 ? `${effectiveStock} em estoque` : 'Esgotado'}
            </span>
          </div>

          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 [text-wrap:balance]">
            {product.title}
          </h1>

          <p className="mt-3 text-sm text-zinc-600 leading-relaxed">{product.shortDescription}</p>

          {/* Pricing Block */}
          <div className="mt-6 pt-5 border-t border-zinc-100">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-zinc-900 tabular-nums">
                {formatCurrency(effectivePrice, product.currency)}
              </span>
              {hasDiscount && product.compareAtPrice && (
                <span className="text-sm text-zinc-400 line-through tabular-nums">
                  {formatCurrency(product.compareAtPrice, product.currency)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-medium text-amber-700 tabular-nums">
              {formatCurrency(pixPrice, product.currency)} no Pix ({siteConfig.pixDiscountPercent}% off) ou até 12x de{' '}
              {formatCurrency(effectivePrice / 12, product.currency)}
            </p>
          </div>

          {/* 1. Color / Formula Option Selector */}
          {product.colorOptions && product.colorOptions.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-medium text-zinc-700 mb-2.5">
                {product.colorOptionLabel ?? 'Cor'}:{' '}
                <span className="text-zinc-900 font-semibold">{selectedColor?.name}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colorOptions.map((color) => {
                  const isSelected = selectedColor?.id === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Size / Number / Volume / Edition Selector */}
          {product.sizeOptions && product.sizeOptions.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-medium text-zinc-700">
                  {product.sizeOptionLabel ?? 'Tamanho'}:{' '}
                  <span className="text-zinc-900 font-semibold">{selectedSize?.label}</span>
                </p>

                {product.sizeGuide && product.sizeGuide.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>{showSizeGuide ? 'Ocultar medidas' : context.guideTitle}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizeOptions.map((size) => {
                  const isSelected = selectedSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      disabled={size.stock <= 0}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`min-w-[48px] px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-900'
                      }`}
                    >
                      {size.label}
                      {size.priceDelta !== 0 && (
                        <span className="ml-1 font-normal opacity-80">
                          ({size.priceDelta > 0 ? `+${formatCurrency(size.priceDelta)}` : formatCurrency(size.priceDelta)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Inline Size Guide Table */}
              {showSizeGuide && product.sizeGuide && (
                <div className="mt-3 p-3.5 rounded-md bg-[#FAFAF9] border border-zinc-200 text-xs">
                  <p className="font-semibold text-zinc-900 mb-2">{context.guideTitle}</p>
                  <div className="divide-y divide-zinc-200">
                    {product.sizeGuide.map((row) => (
                      <div key={row.size} className="py-1.5 flex justify-between gap-3">
                        <span className="font-medium text-zinc-800">{row.size}</span>
                        <span className="text-zinc-600 tabular-nums text-right">
                          {row.measurements}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity & Sales CTAs */}
          <div className="mt-6 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-zinc-300 rounded-md h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 h-full text-zinc-600 hover:text-zinc-900 cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums text-zinc-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(effectiveStock || 1, q + 1))}
                  disabled={quantity >= effectiveStock}
                  className="px-3 h-full text-zinc-600 hover:text-zinc-900 disabled:opacity-40 cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={effectiveStock <= 0}
                onClick={handleBuyNow}
                className="flex-1 h-11 px-6 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                {effectiveStock <= 0 ? 'Esgotado' : 'Comprar Agora'}
              </button>
            </div>

            <button
              type="button"
              disabled={effectiveStock <= 0}
              onClick={handleAdd}
              className="w-full h-11 px-6 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 text-sm font-medium rounded-md transition-colors disabled:opacity-40 cursor-pointer"
            >
              Adicionar à Sacola
            </button>
          </div>

          {/* Product-Type Sales Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <ul className="mt-6 pt-5 border-t border-zinc-100 space-y-2 text-xs text-zinc-700">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Shipping & Category Trust */}
          <div className="mt-5 pt-5 border-t border-zinc-100 space-y-2.5 text-xs text-zinc-600">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-zinc-700 shrink-0" />
              <span>
                {effectivePrice >= siteConfig.freeShippingThreshold
                  ? 'Frete grátis liberado neste pedido.'
                  : `Frete grátis acima de ${formatCurrency(siteConfig.freeShippingThreshold)}.`}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ContextIcon className="w-4 h-4 text-zinc-700 shrink-0" />
              <span>{context.trustLine}</span>
            </div>
          </div>

          {/* Full Markdown Sales Copy */}
          <div className="mt-7 pt-6 border-t border-zinc-200">
            <MarkdownText content={product.descriptionMarkdown} />
          </div>
        </div>
      </div>

      {/* Related Products from Category */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 pt-10 border-t border-zinc-200">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">
              Mais em {categoryLabel}
            </h2>
            <button
              type="button"
              onClick={() => onOpenCategory(product.category)}
              className="text-xs font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer"
            >
              Ver categoria completa
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                categoryLabel={categoryLabel}
                onSelect={onSelectProduct}
                onQuickAdd={(p) => onAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Compact Mobile Purchase Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-zinc-200 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-zinc-500 truncate">
            {selectedColor?.name ? `${selectedColor.name} · ` : ''}
            {selectedSize?.label ?? product.title}
          </p>
          <p className="text-sm font-bold text-zinc-900 tabular-nums">
            {formatCurrency(effectivePrice, product.currency)}
          </p>
        </div>
        <button
          type="button"
          disabled={effectiveStock <= 0}
          onClick={handleBuyNow}
          className="px-5 py-2.5 bg-zinc-900 text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          Comprar Agora
        </button>
      </div>
    </div>
  );
};
