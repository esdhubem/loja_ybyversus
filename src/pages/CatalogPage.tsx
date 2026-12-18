import React, { useMemo } from 'react';
import { ArrowDown, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { formatCurrency, siteConfig } from '../config/site';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeletonGrid } from '../components/ProductSkeletonGrid';
import { ProductVisual } from '../components/ProductVisual';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface CatalogPageProps {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onCategoryChange: (slug: string) => void;
  onOpenCategoryPage: (slug: string) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onRetry: () => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  categories,
  isLoading,
  error,
  searchQuery,
  selectedCategory,
  sortBy,
  onSearchChange,
  onCategoryChange,
  onOpenCategoryPage,
  onSortChange,
  onSelectProduct,
  onQuickAdd,
  onRetry,
}) => {
  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.slug, cat.name));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCat =
        selectedCategory === 'all' || product.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const catName = (categoryNameMap.get(product.category) ?? '').toLowerCase();
      return (
        product.title.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        catName.includes(q) ||
        product.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy, categoryNameMap]);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Yby Versus · Seleção Curada AliExpress
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-zinc-900 leading-[1.12] [text-wrap:balance]">
                Moda, tecnologia, calçados e bem-estar em um só lugar.
              </h1>
              <p className="mt-4 text-[15px] text-zinc-600 leading-relaxed max-w-md">
                {siteConfig.tagline} Escolha cores e tamanhos direto na página de cada item com checkout rápido via Pix e Cartão.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explorar Coleções</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpenCategoryPage('roupas-femininas')}
                  className="px-4 py-3 text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ver Roupas Femininas
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:h-full min-h-[260px] rounded-lg overflow-hidden bg-[#F4F4F2] border border-zinc-200">
                <img
                  src="/src/assets/images/yby_hero_storefront_1797532985674.jpg"
                  alt="Coleção Yby Versus com alfaiataria em linho, tênis em couro, sérum botânico e fones sem fio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Guarantee Strip */}
          <div className="mt-10 pt-8 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-sm font-semibold text-zinc-900 tabular-nums">
                Frete grátis acima de {formatCurrency(siteConfig.freeShippingThreshold)}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">Envio rastreado para todo o Brasil</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900 tabular-nums">
                {siteConfig.pixDiscountPercent}% de desconto no Pix
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">Aprovação imediata via Efí Bank</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">Grade Completa de Tamanhos</p>
              <p className="mt-0.5 text-xs text-zinc-500">Selecione cor e numeração antes de comprar</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900">Aplicativo PWA Offline</p>
              <p className="mt-0.5 text-xs text-zinc-500">Carregamento instantâneo no celular</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Categories Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 lg:pt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
              Departamentos da Loja
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Acesse a página dedicada de cada categoria para filtrar por cor, tamanho e preço.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onOpenCategoryPage(cat.slug)}
                className="group text-left bg-white border border-zinc-200 rounded-lg overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#F4F4F2] overflow-hidden">
                  {cat.heroImage && (
                    <ProductVisual
                      src={cat.heroImage}
                      alt={cat.name}
                      className="transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-700">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                      {count} {count === 1 ? 'item' : 'itens'}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-zinc-800">
                    <span>Abrir página</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full Catalog Section */}
      <section id="catalogo" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900">Vitrine Completa</h2>
            <p className="mt-1 text-sm text-zinc-600 tabular-nums">
              {isLoading
                ? 'Carregando produtos...'
                : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar roupas, sapatos, eletrônicos..."
                aria-label="Buscar produtos no catálogo"
                className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Ordenar produtos"
                className="w-full sm:w-auto pl-8 pr-8 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 cursor-pointer"
              >
                <option value="featured">Destaques</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Filtrar por categoria"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => onCategoryChange('all')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
            }`}
          >
            Todos ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.slug)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="mt-8">
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : error ? (
            <div className="bg-white border border-zinc-200 rounded-lg p-10 text-center">
              <p className="text-sm font-medium text-zinc-900">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center">
              <p className="text-base font-semibold text-zinc-900">
                Nenhum produto encontrado para esta busca
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Tente buscar outro termo ou redefina os filtros de categoria.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onCategoryChange('all');
                }}
                className="mt-5 px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryLabel={categoryNameMap.get(product.category) ?? product.category}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
