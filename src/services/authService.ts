import { siteConfig } from '../config/site';
import type { AuthSession, AuthStateChangeCallback, Order, UserProfile } from '../types';

const SESSION_STORAGE_KEY = 'vertice-auth-session-v1';
const ORDERS_STORAGE_KEY = 'vertice-orders-history-v1';

export interface AuthAdapter {
  readonly mode: 'supabase' | 'mock';
  signInWithGoogle(): Promise<AuthSession>;
  signOut(): Promise<void>;
  getSession(): Promise<AuthSession | null>;
  onAuthStateChange(callback: AuthStateChangeCallback): () => void;
}

const DEFAULT_MOCK_ORDERS: Order[] = [
  {
    id: 'YBY-2026-4812',
    createdAt: '2026-12-08T14:22:00Z',
    status: 'delivered',
    paymentMethod: 'pix',
    subtotal: 349.0,
    shippingCost: 0,
    discount: 17.45,
    total: 331.55,
    customerName: 'Marina Vasconcelos',
    customerEmail: 'marina.vasconcelos@exemplo.com.br',
    shippingSummary: 'Rua Harmonia, 412 · Vila Madalena, São Paulo - SP · CEP 05435-000',
    items: [
      {
        productId: 'yby-fem-blazer',
        title: 'Conjunto Blazer & Saia Linho Siena',
        variantLabel: 'Cor: Areia · Tamanho: M',
        quantity: 1,
        unitPrice: 349.0,
        image: '/src/assets/images/cat_roupas_femininas_1797532984917.jpg',
      },
    ],
  },
  {
    id: 'YBY-2026-4905',
    createdAt: '2026-12-14T19:05:00Z',
    status: 'shipped',
    paymentMethod: 'card',
    subtotal: 389.0,
    shippingCost: 0,
    discount: 0,
    total: 389.0,
    customerName: 'Marina Vasconcelos',
    customerEmail: 'marina.vasconcelos@exemplo.com.br',
    shippingSummary: 'Rua Harmonia, 412 · Vila Madalena, São Paulo - SP · CEP 05435-000',
    cardSummary: {
      brand: 'Mastercard',
      last4: '4829',
      installments: 3,
    },
    items: [
      {
        productId: 'yby-sap-tenis',
        title: 'Tênis Minimal Couro & Camurça',
        variantLabel: 'Cor: Off-White & Café · Numeração: 38',
        quantity: 1,
        unitPrice: 389.0,
        image: '/src/assets/images/cat_sapatos_1797533197668.jpg',
      },
    ],
  },
];

class MockAuthAdapter implements AuthAdapter {
  readonly mode = 'mock' as const;
  private listeners = new Set<AuthStateChangeCallback>();

  private readSession(): AuthSession | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw) as AuthSession;
      if (session.expiresAt < Date.now()) {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }

  private emit(session: AuthSession | null): void {
    this.listeners.forEach((cb) => cb(session));
  }

  async signInWithGoogle(): Promise<AuthSession> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const user: UserProfile = {
      id: 'usr_google_demo_01',
      email: 'marina.vasconcelos@exemplo.com.br',
      fullName: 'Marina Vasconcelos',
      provider: 'google',
      createdAt: '2026-06-12T10:00:00Z',
    };
    const session: AuthSession = {
      accessToken: 'mock_supabase_jwt_' + Math.random().toString(36).slice(2, 12),
      expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7,
      user,
    };
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
    this.emit(session);
    return session;
  }

  async signOut(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    this.emit(null);
  }

  async getSession(): Promise<AuthSession | null> {
    return this.readSession();
  }

  onAuthStateChange(callback: AuthStateChangeCallback): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }
}

/**
 * Adaptador REST pronto para Supabase GoTrue (Zero SDK pesado / Edge-ready).
 * Ao configurar VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY, redireciona para
 * /auth/v1/authorize?provider=google e lê o token de retorno na URL.
 */
class SupabaseRestAuthAdapter implements AuthAdapter {
  readonly mode = 'supabase' as const;
  private readonly supabaseUrl: string;
  private readonly anonKey: string;
  private readonly mockFallback = new MockAuthAdapter();

  constructor(supabaseUrl: string, anonKey: string) {
    this.supabaseUrl = supabaseUrl.replace(/\/$/, '');
    this.anonKey = anonKey;
  }

  async signInWithGoogle(): Promise<AuthSession> {
    const redirectTo = encodeURIComponent(window.location.origin);
    const authorizeUrl = `${this.supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
    window.location.assign(authorizeUrl);
    return new Promise(() => {
      // Navigation takes over; promise remains pending until redirect
    });
  }

  async signOut(): Promise<void> {
    const session = await this.getSession();
    if (session) {
      await fetch(`${this.supabaseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: this.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
        },
      }).catch(() => undefined);
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    await this.mockFallback.signOut();
  }

  async getSession(): Promise<AuthSession | null> {
    if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const accessToken = params.get('access_token');
      const expiresIn = Number(params.get('expires_in') ?? '3600');
      if (accessToken) {
        const res = await fetch(`${this.supabaseUrl}/auth/v1/user`, {
          headers: {
            apikey: this.anonKey,
            Authorization: `Bearer ${accessToken}`,
          },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            id: string;
            email?: string;
            created_at?: string;
            user_metadata?: { full_name?: string; name?: string; avatar_url?: string };
          };
          const session: AuthSession = {
            accessToken,
            expiresAt: Date.now() + expiresIn * 1000,
            user: {
              id: data.id,
              email: data.email ?? '',
              fullName: data.user_metadata?.full_name ?? data.user_metadata?.name ?? 'Cliente',
              avatarUrl: data.user_metadata?.avatar_url,
              provider: 'google',
              createdAt: data.created_at ?? new Date().toISOString(),
            },
          };
          window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
          return session;
        }
      }
    }
    return this.mockFallback.getSession();
  }

  onAuthStateChange(callback: AuthStateChangeCallback): () => void {
    return this.mockFallback.onAuthStateChange(callback);
  }
}

export const authService: AuthAdapter = siteConfig.features.useSupabaseAuth
  ? new SupabaseRestAuthAdapter(siteConfig.env.supabaseUrl, siteConfig.env.supabaseAnonKey)
  : new MockAuthAdapter();

export function getSavedOrders(): Order[] {
  if (typeof window === 'undefined') return DEFAULT_MOCK_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_MOCK_ORDERS;
    const saved = JSON.parse(raw) as Order[];
    return [...saved, ...DEFAULT_MOCK_ORDERS];
  } catch {
    return DEFAULT_MOCK_ORDERS;
  }
}

export function saveOrderToHistory(order: Order): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    const existing = raw ? (JSON.parse(raw) as Order[]) : [];
    const updated = [order, ...existing.filter((o) => o.id !== order.id)];
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}
