import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Clock, CreditCard, Loader2, QrCode, ShoppingBag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { formatCurrency, siteConfig } from '../config/site';
import { checkoutService } from '../services/checkoutService';
import { calculateCartTotals, useCartStore } from '../store/useCartStore';
import { CheckoutFormSchema, type CheckoutFormValues, type Order, type UserProfile } from '../types';
import { PixQrPreview } from '../components/PixQrPreview';
import { ProductVisual } from '../components/ProductVisual';

interface CheckoutPageProps {
  user: UserProfile | null;
  onBackToCatalog: () => void;
  onGoToAccount: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  user,
  onBackToCatalog,
  onGoToAccount,
}) => {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmingPix, setConfirmingPix] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(CheckoutFormSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      cpf: '',
      phone: '',
      cep: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
      paymentMethod: 'pix',
      cardInstallments: 1,
    },
  });

  const paymentMethod = watch('paymentMethod');
  const totals = calculateCartTotals(items, paymentMethod);

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitError(null);
    try {
      const order = await checkoutService.createOrder({
        customer: values,
        items,
        subtotal: totals.subtotal,
        shippingCost: totals.shippingCost,
        discount: totals.discount,
        total: totals.total,
      });
      setCompletedOrder(order);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao finalizar pedido.');
    }
  };

  const handleSimulatePixConfirmation = async () => {
    if (!completedOrder?.pix) return;
    setConfirmingPix(true);
    try {
      const status = await checkoutService.confirmPixPayment(completedOrder.pix.txid);
      setCompletedOrder((prev) => (prev ? { ...prev, status } : null));
    } finally {
      setConfirmingPix(false);
    }
  };

  if (completedOrder) {
    const isPaid = completedOrder.status === 'paid';
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <div className="bg-white border border-zinc-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            {isPaid ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-xs font-mono text-zinc-500">Pedido #{completedOrder.id}</p>
              <h1 className="mt-1 text-2xl font-bold text-zinc-900">
                {isPaid
                  ? 'Pagamento confirmado — Preparando envio'
                  : 'Pedido registrado — Aguardando pagamento Pix'}
              </h1>
              <p className="mt-1 text-sm text-zinc-600">
                Enviamos o comprovante e atualizações para{' '}
                <strong className="font-medium text-zinc-900">{completedOrder.customerEmail}</strong>.
              </p>
            </div>
          </div>

          {completedOrder.paymentMethod === 'pix' && completedOrder.pix && !isPaid && (
            <div className="space-y-4">
              <PixQrPreview
                copiaECola={completedOrder.pix.copiaECola}
                txid={completedOrder.pix.txid}
              />
              {checkoutService.mode === 'efi-mock' && (
                <div className="flex items-center justify-between gap-4 p-4 rounded-md bg-zinc-50 border border-zinc-200">
                  <span className="text-xs text-zinc-600">
                    Ambiente de demonstração Efí Bank ativo. Simule a compensação do Pix abaixo:
                  </span>
                  <button
                    type="button"
                    disabled={confirmingPix}
                    onClick={handleSimulatePixConfirmation}
                    className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {confirmingPix ? 'Confirmando...' : 'Simular Pagamento Pix'}
                  </button>
                </div>
              )}
            </div>
          )}

          {completedOrder.cardSummary && (
            <div className="p-4 rounded-md bg-[#FAFAF9] border border-zinc-200 text-sm text-zinc-700">
              Cartão {completedOrder.cardSummary.brand} final{' '}
              <span className="font-mono font-medium">{completedOrder.cardSummary.last4}</span> em{' '}
              {completedOrder.cardSummary.installments}x — Pagamento aprovado.
            </div>
          )}

          <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Entrega</p>
              <p className="mt-1 text-zinc-800">{completedOrder.customerName}</p>
              <p className="text-xs text-zinc-600 mt-0.5">{completedOrder.shippingSummary}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Total</p>
              <p className="mt-1 text-xl font-bold text-zinc-900 tabular-nums">
                {formatCurrency(completedOrder.total)}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToAccount}
              className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md cursor-pointer"
            >
              Ver em Minha Conta
            </button>
            <button
              type="button"
              onClick={onBackToCatalog}
              className="px-5 py-2.5 border border-zinc-300 text-zinc-800 hover:bg-zinc-50 text-sm font-medium rounded-md cursor-pointer"
            >
              Continuar comprando
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto stroke-[1.5]" />
        <h1 className="mt-4 text-xl font-bold text-zinc-900">Sua sacola está vazia</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Adicione pelo menos um produto antes de seguir para o checkout.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-6 px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-md hover:bg-zinc-800 cursor-pointer"
        >
          Explorar Catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar ao catálogo</span>
      </button>

      <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
        Finalizar Pedido
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Data */}
          <section className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-zinc-900">1. Dados Pessoais</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="fullName">
                  Nome completo
                </label>
                <input
                  id="fullName"
                  {...register('fullName')}
                  placeholder="Ex.: Marina Vasconcelos"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="email">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="voce@exemplo.com.br"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="cpf">
                  CPF
                </label>
                <input
                  id="cpf"
                  {...register('cpf')}
                  placeholder="000.000.000-00"
                  className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.cpf && <p className="mt-1 text-xs text-red-600">{errors.cpf.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="phone">
                  Telefone / WhatsApp
                </label>
                <input
                  id="phone"
                  {...register('phone')}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-zinc-900">2. Endereço de Entrega</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-6 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="cep">
                  CEP
                </label>
                <input
                  id="cep"
                  {...register('cep')}
                  placeholder="05435-000"
                  className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.cep && <p className="mt-1 text-xs text-red-600">{errors.cep.message}</p>}
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="street">
                  Logradouro
                </label>
                <input
                  id="street"
                  {...register('street')}
                  placeholder="Rua, avenida..."
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.street && (
                  <p className="mt-1 text-xs text-red-600">{errors.street.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="number">
                  Número
                </label>
                <input
                  id="number"
                  {...register('number')}
                  placeholder="412"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.number && (
                  <p className="mt-1 text-xs text-red-600">{errors.number.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="complement">
                  Complemento
                </label>
                <input
                  id="complement"
                  {...register('complement')}
                  placeholder="Apto, bloco..."
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="neighborhood">
                  Bairro
                </label>
                <input
                  id="neighborhood"
                  {...register('neighborhood')}
                  placeholder="Vila Madalena"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.neighborhood && (
                  <p className="mt-1 text-xs text-red-600">{errors.neighborhood.message}</p>
                )}
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="city">
                  Cidade
                </label>
                <input
                  id="city"
                  {...register('city')}
                  placeholder="São Paulo"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="state">
                  UF
                </label>
                <input
                  id="state"
                  maxLength={2}
                  {...register('state')}
                  placeholder="SP"
                  className="w-full px-3 py-2 text-sm uppercase border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
                {errors.state && (
                  <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Payment Method (Efí Bank Ready) */}
          <section className="bg-white border border-zinc-200 rounded-lg p-6">
            <h2 className="text-base font-semibold text-zinc-900">
              3. Pagamento (Efí Bank)
            </h2>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setValue('paymentMethod', 'pix', { shouldValidate: true })}
                className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'pix'
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Pix Instantâneo</span>
                  <QrCode className="w-4 h-4" />
                </div>
                <p
                  className={`mt-1 text-xs ${
                    paymentMethod === 'pix' ? 'text-amber-300' : 'text-amber-700'
                  }`}
                >
                  {siteConfig.pixDiscountPercent}% de desconto · Aprovação na hora
                </p>
              </button>

              <button
                type="button"
                onClick={() => setValue('paymentMethod', 'card', { shouldValidate: true })}
                className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Cartão de Crédito</span>
                  <CreditCard className="w-4 h-4" />
                </div>
                <p
                  className={`mt-1 text-xs ${
                    paymentMethod === 'card' ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  Em até 12x sem burocracia
                </p>
              </button>
            </div>

            {paymentMethod === 'pix' ? (
              <p className="mt-4 text-xs text-zinc-600 leading-relaxed bg-[#FAFAF9] border border-zinc-200 rounded-md p-3.5">
                Ao confirmar o pedido, geraremos o QR Code e o código Pix Copia e Cola via Efí Bank com validade de 30 minutos.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
                <div className="sm:col-span-2">
                  <label
                    className="block text-xs font-medium text-zinc-700 mb-1"
                    htmlFor="cardNumber"
                  >
                    Número do cartão
                  </label>
                  <input
                    id="cardNumber"
                    {...register('cardNumber')}
                    placeholder="4532 0000 0000 0000"
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  {errors.cardNumber && (
                    <p className="mt-1 text-xs text-red-600">{errors.cardNumber.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    className="block text-xs font-medium text-zinc-700 mb-1"
                    htmlFor="cardHolder"
                  >
                    Nome impresso no cartão
                  </label>
                  <input
                    id="cardHolder"
                    {...register('cardHolder')}
                    placeholder="MARINA VASCONCELOS"
                    className="w-full px-3 py-2 text-sm uppercase border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  {errors.cardHolder && (
                    <p className="mt-1 text-xs text-red-600">{errors.cardHolder.message}</p>
                  )}
                </div>

                <div>
                  <label
                    className="block text-xs font-medium text-zinc-700 mb-1"
                    htmlFor="cardExpiry"
                  >
                    Validade (MM/AA)
                  </label>
                  <input
                    id="cardExpiry"
                    {...register('cardExpiry')}
                    placeholder="08/30"
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  {errors.cardExpiry && (
                    <p className="mt-1 text-xs text-red-600">{errors.cardExpiry.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1" htmlFor="cardCvv">
                    CVV
                  </label>
                  <input
                    id="cardCvv"
                    {...register('cardCvv')}
                    placeholder="123"
                    maxLength={4}
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  {errors.cardCvv && (
                    <p className="mt-1 text-xs text-red-600">{errors.cardCvv.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    className="block text-xs font-medium text-zinc-700 mb-1"
                    htmlFor="cardInstallments"
                  >
                    Parcelamento
                  </label>
                  <select
                    id="cardInstallments"
                    {...register('cardInstallments', { valueAsNumber: true })}
                    className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  >
                    {[1, 2, 3, 6, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n}x de {formatCurrency(totals.total / n)} sem juros
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-zinc-200 rounded-lg p-6 space-y-5">
          <h2 className="text-base font-semibold text-zinc-900">Resumo do Pedido</h2>

          <div className="divide-y divide-zinc-100 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="py-3 flex items-center gap-3">
                <div className="w-14 h-11 rounded bg-[#F4F4F2] border border-zinc-200 overflow-hidden shrink-0">
                  <ProductVisual src={item.image} alt={item.title} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">{item.title}</p>
                  <p className="text-xs text-zinc-500">
                    Qtd {item.quantity}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                  </p>
                </div>
                <span className="text-sm font-medium text-zinc-900 tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-zinc-200 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-amber-700">
                <span>Desconto Pix ({siteConfig.pixDiscountPercent}%)</span>
                <span className="tabular-nums">-{formatCurrency(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>Frete</span>
              <span className="tabular-nums">
                {totals.shippingCost === 0 ? 'Grátis' : formatCurrency(totals.shippingCost)}
              </span>
            </div>
            <div className="pt-3 border-t border-zinc-200 flex justify-between items-baseline">
              <span className="font-semibold text-zinc-900">Total</span>
              <span className="text-xl font-bold text-zinc-900 tabular-nums">
                {formatCurrency(totals.total)}
              </span>
            </div>
          </div>

          {submitError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processando...</span>
              </>
            ) : (
              <span>
                {paymentMethod === 'pix'
                  ? `Gerar Pix de ${formatCurrency(totals.total)}`
                  : `Pagar ${formatCurrency(totals.total)}`}
              </span>
            )}
          </button>
        </aside>
      </form>
    </div>
  );
};
