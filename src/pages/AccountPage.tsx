import React from 'react';
import { CheckCircle2, Clock, LogOut, PackageCheck, Truck, Wifi, WifiOff } from 'lucide-react';
import { formatCurrency } from '../config/site';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getSavedOrders } from '../services/authService';
import type { OrderStatus, UserProfile } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface AccountPageProps {
  user: UserProfile | null;
  onOpenLogin: () => void;
  onSignOut: () => void;
  onExploreCatalog: () => void;
}

function getOrderStatusMeta(status: OrderStatus) {
  switch (status) {
    case 'delivered':
      return { label: 'Entregue', icon: PackageCheck, color: 'text-emerald-700' };
    case 'shipped':
      return { label: 'Em trânsito', icon: Truck, color: 'text-zinc-800' };
    case 'paid':
    case 'preparing':
      return { label: 'Pago · Preparando envio', icon: CheckCircle2, color: 'text-emerald-700' };
    case 'awaiting_payment':
    default:
      return { label: 'Aguardando pagamento', icon: Clock, color: 'text-amber-700' };
  }
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  onOpenLogin,
  onSignOut,
  onExploreCatalog,
}) => {
  const isOnline = useOnlineStatus();
  const orders = getSavedOrders();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Minha Conta
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Perfil de cliente, histórico de pedidos e status do aplicativo offline.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-600 px-3 py-1.5 bg-white border border-zinc-200 rounded-md">
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>{isOnline ? 'Conectado' : 'Modo Offline'}</span>
          </div>
          <PWAInstallButton />
        </div>
      </div>

      {/* User Card */}
      {user ? (
        <section className="bg-white border border-zinc-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-zinc-900 text-white flex items-center justify-center text-lg font-semibold shrink-0">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">{user.fullName}</h2>
              <p className="text-sm text-zinc-600">{user.email}</p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Sessão autenticada via Google
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 border border-zinc-300 rounded-md hover:bg-zinc-50 transition-colors self-start sm:self-center cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair da conta</span>
          </button>
        </section>
      ) : (
        <section className="bg-white border border-zinc-200 rounded-lg p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              Entre com sua conta Google
            </h2>
            <p className="mt-1 text-sm text-zinc-600 max-w-lg">
              Sincronize seus pedidos entre dispositivos e preencha automaticamente seu endereço no checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            Entrar com Google
          </button>
        </section>
      )}

      {/* Orders List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">
            Pedidos Recentes ({user ? orders.length : 0})
          </h2>
          <button
            type="button"
            onClick={onExploreCatalog}
            className="text-xs font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 cursor-pointer"
          >
            Explorar catálogo
          </button>
        </div>

        {!user ? (
          <div className="bg-white border border-zinc-200 rounded-lg p-8 text-center text-sm text-zinc-600">
            Faça login com Google acima para visualizar o histórico de pedidos da sua conta.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusMeta = getOrderStatusMeta(order.status);
              const StatusIcon = statusMeta.icon;
              const formattedDate = new Intl.DateTimeFormat('pt-BR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }).format(new Date(order.createdAt));

              return (
                <article
                  key={order.id}
                  className="bg-white border border-zinc-200 rounded-lg p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                      <span className="font-mono font-semibold text-zinc-900">#{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formattedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {order.paymentMethod === 'pix'
                          ? 'Pix (Efí Bank)'
                          : `Cartão ${order.cardSummary ? `•••• ${order.cardSummary.last4}` : ''}`}
                      </span>
                    </div>

                    <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.color}`}>
                      <StatusIcon className="w-4 h-4 shrink-0" />
                      <span>{statusMeta.label}</span>
                    </div>
                  </div>

                  <div className="divide-y divide-zinc-100">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-2.5 flex items-center gap-3.5">
                        <div className="w-14 h-11 rounded bg-[#F4F4F2] border border-zinc-200 overflow-hidden shrink-0">
                          <ProductVisual src={item.image} alt={item.title} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-zinc-900 truncate">{item.title}</p>
                          <p className="text-xs text-zinc-500">
                            {item.quantity} un.
                            {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-zinc-900 tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="truncate">{order.shippingSummary}</span>
                    <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
                      Total: {formatCurrency(order.total)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
