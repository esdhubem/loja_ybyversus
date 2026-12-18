import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeletonGrid } from '../components/ProductSkeletonGrid';
import { ProductVisual } from '../components/ProductVisual';
import type { SortOption } from './CatalogPage';

interface CategoryPageProps {
  category: Category;
  allCategories: Category[];
  products: Product[];
  isLoading: boolean;
  onBackHome: () => void;
  onSwitchCategory: (slug: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  category,
  allCategories,
  products,
  isLoading,
  onBackHome,
  onSwitchCategory,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryProducts = useMemo(
    () => products.filter((p) => p.category === category.slug),
    [products, category.slug]
  );

  const availableColors = useMemo(() => {
    const map = new Map<string, { id: string; name: string; hex: string }>();
    categoryProducts.forEach((p) => {
      p.colorOptions?.forEach((c) => {
        if (!map.has(c.id)) map.set(c.id, c);
      });
    });
    return Array.from(map.values());
  }, [categoryProducts]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    categoryProducts.forEach((p) => {
      p.sizeOptions?.forEach((s) => set.add(s.label));
    });
    return Array.from(set);
  }, [categoryProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categoryProducts.filter((product) => {
      if (selectedColor !== 'all') {
        const hasColor = product.colorOptions?.some((c) => c.id === selectedColor);
        if (!hasColor) return false;
      }
      if (selectedSize !== 'all') {
        const hasSize = product.sizeOptions?.some((s) => s.label === selectedSize);
        if (!hasSize) return false;
      }
      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [categoryProducts, searchQuery, selectedColor, selectedSize, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedColor('all');
    setSelectedSize('all');
    setSortBy('featured');
  };

  const handleCategorySwitch = (slug: string) => {
    resetFilters();
    onSwitchCategory(slug);
  };

  return (
    <div>
      {/* Category Header Banner */}
      <section className="bg-white border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Yby Versus</span>
          </button>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Departamento · Curadoria AliExpress
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 [text-wrap:balance]">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
                  {category.description}
                </p>
              )}
              <p className="mt-4 text-xs text-zinc-500 tabular-nums">
                {categoryProducts.length}{' '}
                {categoryProducts.length === 1 ? 'produto disponível' : 'produtos disponíveis'} nesta categoria
              </p>
            </div>

            {category.heroImage && (
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F4F4F2] border border-zinc-200">
                  <ProductVisual src={category.heroImage} alt={category.name} />
                </div>
              </div>
            )}
          </div>

          {/* Quick Category Switcher */}
          <div
            className="mt-8 pt-6 border-t border-zinc-200 flex items-center gap-1.5 overflow-x-auto"
            role="navigation"
            aria-label="Trocar categoria"
          >
            {allCategories.map((cat) => {
              const active = cat.slug === category.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySwitch(cat.slug)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category Filter Toolbar & Products */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-zinc-200 rounded-lg p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Buscar em ${category.name}...`}
                aria-label={`Buscar em ${category.name}`}
                className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Ordenar produtos da categoria"
                  className="w-full sm:w-auto pl-8 pr-8 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 cursor-pointer"
                >
                  <option value="featured">Destaques</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                </select>
              </div>
            </div>
          </div>

          {/* Color & Size/Option Attribute Filters */}
          {(availableColors.length > 0 || availableSizes.length > 0) && (
            <div className="pt-3 border-t border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {availableColors.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-zinc-500 mr-1">Cor / Opção:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedColor('all')}
                    className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                      selectedColor === 'all'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    Todas
                  </button>
                  {availableColors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() =>
                        setSelectedColor(selectedColor === color.id ? 'all' : color.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer transition-colors ${
                        selectedColor === color.id
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {availableSizes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-zinc-500 mr-1">Tamanho / Opção:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedSize('all')}
                    className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                      selectedSize === 'all'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    Todos
                  </button>
                  {availableSizes.map((sizeLabel) => (
                    <button
                      key={sizeLabel}
                      type="button"
                      onClick={() =>
                        setSelectedSize(selectedSize === sizeLabel ? 'all' : sizeLabel)
                      }
                      className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer transition-colors ${
                        selectedSize === sizeLabel
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      {sizeLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Category Products Grid */}
        <div className="mt-8">
          {isLoading ? (
            <ProductSkeletonGrid />
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center">
              <p className="text-base font-semibold text-zinc-900">
                Nenhum produto encontrado nesta combinação de filtros
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Limpe os filtros de cor ou tamanho para ver todos os itens de {category.name}.
              </p>
              <button
                type="button"
                onClick={resetFilters}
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
                  categoryLabel={category.name}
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
