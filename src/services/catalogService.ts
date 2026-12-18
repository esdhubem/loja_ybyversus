import { siteConfig } from '../config/site';
import mockCatalogRaw from '../data/catalog.mock.json';
import { CatalogPayloadSchema, type CatalogPayload, type Product } from '../types';

const CATALOG_CACHE_KEY = 'vertice-catalog-cache-v1';

export interface CatalogAdapter {
  fetchCatalog(): Promise<CatalogPayload>;
  getProductBySlug(slug: string): Promise<Product | null>;
}

function normalizeCatalog(payload: CatalogPayload): CatalogPayload {
  return {
    ...payload,
    products: payload.products.filter((product) => product.active),
  };
}

function readCachedCatalog(): CatalogPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = CatalogPayloadSchema.safeParse(JSON.parse(raw));
    return parsed.success ? normalizeCatalog(parsed.data) : null;
  } catch {
    return null;
  }
}

function writeCachedCatalog(payload: CatalogPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

class MockCatalogAdapter implements CatalogAdapter {
  async fetchCatalog(): Promise<CatalogPayload> {
    const parsed = CatalogPayloadSchema.parse(mockCatalogRaw);
    const normalized = normalizeCatalog(parsed);
    writeCachedCatalog(normalized);
    return normalized;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const catalog = await this.fetchCatalog();
    return catalog.products.find((p) => p.slug === slug) ?? null;
  }
}

class RemoteCatalogAdapter implements CatalogAdapter {
  private readonly url: string;
  private readonly fallback: MockCatalogAdapter;

  constructor(url: string) {
    this.url = url;
    this.fallback = new MockCatalogAdapter();
  }

  async fetchCatalog(): Promise<CatalogPayload> {
    try {
      const response = await fetch(this.url, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json: unknown = await response.json();
      const parsed = CatalogPayloadSchema.parse(json);
      const normalized = normalizeCatalog(parsed);
      writeCachedCatalog(normalized);
      return normalized;
    } catch {
      const cached = readCachedCatalog();
      if (cached) return cached;
      return this.fallback.fetchCatalog();
    }
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const catalog = await this.fetchCatalog();
    return catalog.products.find((p) => p.slug === slug) ?? null;
  }
}

export const catalogService: CatalogAdapter = siteConfig.features.useExternalCatalog
  ? new RemoteCatalogAdapter(siteConfig.env.catalogUrl)
  : new MockCatalogAdapter();
