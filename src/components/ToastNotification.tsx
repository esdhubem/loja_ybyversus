import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export const ToastNotification: React.FC = () => {
  const message = useCartStore((state) => state.lastAddedToast);
  const dismissToast = useCartStore((state) => state.dismissToast);
  const openDrawer = useCartStore((state) => state.openDrawer);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 2800);
    return () => clearTimeout(timer);
  }, [message, dismissToast]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 max-w-sm bg-zinc-900 text-white rounded-lg shadow-lg border border-zinc-800 px-4 py-3 flex items-center gap-3"
    >
      <Check className="w-4 h-4 text-amber-400 shrink-0" />
      <span className="text-xs font-medium leading-snug">{message}</span>
      <button
        type="button"
        onClick={() => {
          dismissToast();
          openDrawer();
        }}
        className="text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
      >
        Ver sacola
      </button>
      <button
        type="button"
        onClick={dismissToast}
        className="p-0.5 text-zinc-400 hover:text-white cursor-pointer"
        aria-label="Dispensar aviso"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
