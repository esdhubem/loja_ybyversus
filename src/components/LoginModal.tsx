import React, { useState } from 'react';
import { Loader2, ShieldCheck, X } from 'lucide-react';
import { siteConfig } from '../config/site';
import { authService } from '../services/authService';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.signInWithGoogle();
      onSuccess();
      onClose();
    } catch {
      setError('Não foi possível iniciar a sessão. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-zinc-200 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="login-modal-title" className="text-lg font-semibold text-zinc-900">
              Acessar sua conta
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Entre com sua conta Google para acompanhar pedidos e agilizar o checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md cursor-pointer"
            aria-label="Fechar login"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={isLoading}
          onClick={handleGoogleSignIn}
          className="mt-6 w-full py-3 px-4 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-medium flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
          )}
          <span>{isLoading ? 'Conectando...' : 'Continuar com Google'}</span>
        </button>

        <div className="mt-5 pt-4 border-t border-zinc-100 flex items-start gap-2.5 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
          <span>
            {siteConfig.features.useSupabaseAuth
              ? 'Autenticação OAuth segura via Supabase Auth.'
              : 'Modo demonstração ativo: ao definir VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY, o login conectará diretamente ao Supabase Google OAuth.'}
          </span>
        </div>
      </div>
    </div>
  );
};
