export interface SiteConfig {
  storeName: string;
  storeShortName: string;
  tagline: string;
  currency: 'BRL';
  locale: 'pt-BR';
  freeShippingThreshold: number;
  defaultShippingCost: number;
  pixDiscountPercent: number;
  supportEmail: string;
  env: {
    catalogUrl: string;
    supabaseUrl: string;
    supabaseAnonKey: string;
    checkoutApiUrl: string;
  };
  features: {
    useExternalCatalog: boolean;
    useSupabaseAuth: boolean;
    useExternalCheckout: boolean;
    enablePWA: boolean;
  };
}
