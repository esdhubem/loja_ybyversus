import { z } from 'zod';
import type { SiteConfig } from '../types';

const EnvSchema = z.object({
  VITE_STORE_NAME: z.string().optional(),
  VITE_FREE_SHIPPING_THRESHOLD: z.string().optional(),
  VITE_DEFAULT_SHIPPING_COST: z.string().optional(),
  VITE_CATALOG_URL: z.string().optional(),
  VITE_SUPABASE_URL: z.string().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().optional(),
  VITE_CHECKOUT_API_URL: z.string().optional(),
});

const rawEnv = EnvSchema.safeParse(import.meta.env);
const env = rawEnv.success ? rawEnv.data : {};

function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

const catalogUrl = (env.VITE_CATALOG_URL ?? '').trim();
const supabaseUrl = (env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const checkoutApiUrl = (env.VITE_CHECKOUT_API_URL ?? '').trim();

export const siteConfig: SiteConfig = {
  storeName: (env.VITE_STORE_NAME ?? '').trim() || 'Yby Versus',
  storeShortName: 'Yby Versus',
  tagline:
    'Curadoria AliExpress de moda feminina e masculina, calçados, eletrônicos e produtos naturais.',
  currency: 'BRL',
  locale: 'pt-BR',
  freeShippingThreshold: parsePositiveNumber(env.VITE_FREE_SHIPPING_THRESHOLD, 299),
  defaultShippingCost: parsePositiveNumber(env.VITE_DEFAULT_SHIPPING_COST, 24.9),
  pixDiscountPercent: 5,
  supportEmail: 'atendimento@ybyversus.com.br',
  env: {
    catalogUrl,
    supabaseUrl,
    supabaseAnonKey,
    checkoutApiUrl,
  },
  features: {
    useExternalCatalog: catalogUrl.length > 0,
    useSupabaseAuth: supabaseUrl.length > 0 && supabaseAnonKey.length > 0,
    useExternalCheckout: checkoutApiUrl.length > 0,
    enablePWA: true,
  },
};

export function formatCurrency(value: number, currency: string = siteConfig.currency): string {
  return new Intl.NumberFormat(siteConfig.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}
