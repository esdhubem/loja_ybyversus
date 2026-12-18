import { useCallback, useEffect, useMemo, useState } from 'react';
import { siteConfig } from './config/site';
import { authService } from './services/authService';
import { catalogService } from './services/catalogService';
import { useCartStore, type SelectedProductOptions } from './store/useCartStore';
import type { Category, Product, UserProfile } from './types';
import { CartDrawer } from './components/CartDrawer';
import { Header, type ActiveRoute } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ToastNotification } from './components/ToastNotification';
import { AccountPage } from './pages/AccountPage';
import { CatalogPage, type SortOption } from './pages/CatalogPage';
import { CategoryPage } from './pages/CategoryPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('catalog');
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('roupas-femininas');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [catalogFilterCategory, setCatalogFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  const loadCatalog = useCallback(async () => {
    setIsLoadingCatalog(true);
    setCatalogError(null);
    try {
      const payload = await catalogService.fetchCatalog();
      setProducts(payload.products);
      setCategories(payload.categories);
    } catch {
      setCatalogError('Não foi possível carregar o catálogo no momento.');
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  // Sync URL hash (#/categoria/..., #/produto/..., #/checkout, #/conta) for browser Back/Forward
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('/categoria/')) {
        const slug = decodeURIComponent(hash.replace('/categoria/', ''));
        if (categories.some((c) => c.slug === slug)) {
          setActiveCategorySlug(slug);
          setRoute('category');
          return;
        }
      }
      if (hash.startsWith('/produto/')) {
        const slug = decodeURIComponent(hash.replace('/produto/', ''));
        const found = products.find((p) => p.slug === slug);
        if (found) {
          setSelectedProduct(found);
          setRoute('product');
          return;
        }
      }
      if (hash === '/checkout') {
        setRoute('checkout');
        return;
      }
      if (hash === '/conta') {
        setRoute('account');
        return;
      }
      if (hash === '' || hash === '/') {
        setRoute('catalog');
      }
    };

    if (products.length > 0 || categories.length > 0) {
      syncFromHash();
    }
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [products, categories]);

  useEffect(() => {
    let mounted = true;
    void authService.getSession().then((session) => {
      if (mounted) {
        setUser(session?.user ?? null);
      }
    });
    const unsubscribe = authService.onAuthStateChange((session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((cat) => map.set(cat.slug, cat));
    return map;
  }, [categories]);

  const handleNavigate = (nextRoute: ActiveRoute, categorySlug?: string) => {
    if (nextRoute === 'category' && categorySlug) {
      setActiveCategorySlug(categorySlug);
      window.location.hash = `#/categoria/${encodeURIComponent(categorySlug)}`;
    } else if (nextRoute === 'checkout') {
      window.location.hash = '#/checkout';
    } else if (nextRoute === 'account') {
      window.location.hash = '#/conta';
    } else {
      window.location.hash = '#/';
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setRoute('product');
    window.location.hash = `#/produto/${encodeURIComponent(product.slug)}`;
  };

  const handleAddToCart = (
    product: Product,
    options?: SelectedProductOptions,
    quantity = 1
  ) => {
    addItem(product, options, quantity);
  };

  const handleBuyNow = (
    product: Product,
    options?: SelectedProductOptions,
    quantity = 1
  ) => {
    addItem(product, options, quantity);
    handleNavigate('checkout');
  };

  const handleSignOut = async () => {
    await authService.signOut();
    setUser(null);
  };

  const activeCategoryObj = categoryMap.get(activeCategorySlug) ?? categories[0];

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter((p) => p.id !== selectedProduct.id && p.category === selectedProduct.category)
      .slice(0, 3);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-zinc-900">
      <Header
        activeRoute={route}
        activeCategory={activeCategorySlug}
        categories={categories}
        user={user}
        onNavigate={handleNavigate}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      <main className="flex-1">
        {route === 'catalog' && (
          <CatalogPage
            products={products}
            categories={categories}
            isLoading={isLoadingCatalog}
            error={catalogError}
            searchQuery={searchQuery}
            selectedCategory={catalogFilterCategory}
            sortBy={sortBy}
            onSearchChange={setSearchQuery}
            onCategoryChange={setCatalogFilterCategory}
            onOpenCategoryPage={(slug) => handleNavigate('category', slug)}
            onSortChange={setSortBy}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={(p) => handleAddToCart(p)}
            onRetry={loadCatalog}
          />
        )}

        {route === 'category' && activeCategoryObj && (
          <CategoryPage
            category={activeCategoryObj}
            allCategories={categories}
            products={products}
            isLoading={isLoadingCatalog}
            onBackHome={() => handleNavigate('catalog')}
            onSwitchCategory={(slug) => handleNavigate('category', slug)}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={(p) => handleAddToCart(p)}
          />
        )}

        {route === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            categoryLabel={
              categoryMap.get(selectedProduct.category)?.name ?? selectedProduct.category
            }
            relatedProducts={relatedProducts}
            onBackHome={() => handleNavigate('catalog')}
            onOpenCategory={(slug) => handleNavigate('category', slug)}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            user={user}
            onBackToCatalog={() => handleNavigate('catalog')}
            onGoToAccount={() => handleNavigate('account')}
          />
        )}

        {route === 'account' && (
          <AccountPage
            user={user}
            onOpenLogin={() => setIsLoginOpen(true)}
            onSignOut={handleSignOut}
            onExploreCatalog={() => handleNavigate('catalog')}
          />
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            <span className="font-semibold text-zinc-900">{siteConfig.storeName}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{siteConfig.supportEmail}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleNavigate('category', cat.slug)}
                className="hover:text-zinc-900 cursor-pointer"
              >
                {cat.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavigate('account')}
              className="hover:text-zinc-900 cursor-pointer font-medium text-zinc-700"
            >
              Minha Conta
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer onCheckout={() => handleNavigate('checkout')} />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={() => {
          void authService.getSession().then((s) => setUser(s?.user ?? null));
        }}
      />
      <ToastNotification />
      <OfflineIndicator />
    </div>
  );
}
