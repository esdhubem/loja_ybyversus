import React from 'react';
import { ShoppingBag, User } from 'lucide-react';
import { siteConfig } from '../config/site';
import { useCartStore } from '../store/useCartStore';
import type { Category, UserProfile } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveRoute = 'catalog' | 'category' | 'product' | 'checkout' | 'account';

interface HeaderProps {
  activeRoute: ActiveRoute;
  activeCategory: string;
  categories: Category[];
  user: UserProfile | null;
  onNavigate: (route: ActiveRoute, categorySlug?: string) => void;
  onOpenLogin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  activeCategory,
  categories,
  user,
  onNavigate,
  onOpenLogin,
}) => {
  const items = useCartStore((state) => state.items);
  const openDrawer = useCartStore((state) => state.openDrawer);
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF9]/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 rounded"
        >
          {siteConfig.storeName}
        </button>

        {/* Zone 2: 5 Category Links (one-line, dedicated Category Pages) */}
        <nav
          aria-label="Departamentos"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-600"
        >
          {categories.map((cat) => {
            const active = activeRoute === 'category' && activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('category', cat.slug)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'text-zinc-900 border-zinc-900'
                    : 'border-transparent hover:text-zinc-900'
                }`}
              >
                {cat.shortLabel ?? cat.name}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />

          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={`Conta de ${user.fullName}`}
            >
              <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[11px] font-semibold">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline max-w-[100px] truncate">
                {user.fullName.split(' ')[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Conta</span>
            </button>
          )}

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Sacola</span>
            <span className="tabular-nums font-mono text-[11px] text-zinc-300">
              ({itemCount})
            </span>
          </button>
        </div>
      </div>

      {/* Compact Horizontal Category Strip on Mobile/Tablet */}
      <div className="lg:hidden border-t border-zinc-100 bg-white px-4 py-1.5 flex items-center gap-4 overflow-x-auto text-xs font-medium text-zinc-600">
        {categories.map((cat) => {
          const active = activeRoute === 'category' && activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('category', cat.slug)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-zinc-900 font-semibold' : 'hover:text-zinc-900'
              }`}
            >
              {cat.shortLabel ?? cat.name}
            </button>
          );
        })}
      </div>
    </header>
  );
};
