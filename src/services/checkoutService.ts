import { siteConfig } from '../config/site';
import type { CartItem, CheckoutFormValues, Order } from '../types';
import { saveOrderToHistory } from './authService';

export interface CreateOrderPayload {
  customer: CheckoutFormValues;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
}

export interface CheckoutAdapter {
  readonly mode: 'efi-remote' | 'efi-mock';
  createOrder(payload: CreateOrderPayload): Promise<Order>;
  confirmPixPayment(txid: string): Promise<'paid' | 'awaiting_payment'>;
}

function buildMockPixCopiaECola(orderId: string, amount: number): string {
  const formattedAmount = amount.toFixed(2);
  const txid = orderId.replace(/[^A-Z0-9]/gi, '').slice(0, 20).padEnd(10, '0');
  return (
    `00020126580014BR.GOV.BCB.PIX0136efi-pagamentos@ybyversus.com.br` +
    `5204000053039865406${formattedAmount}5802BR5910YBY VERSUS6009SAO PAULO` +
    `62140510${txid}6304A9F2`
  );
}

function detectCardBrand(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Elo';
}

class MockEfiCheckoutAdapter implements CheckoutAdapter {
  readonly mode = 'efi-mock' as const;

  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    await new Promise((resolve) => setTimeout(resolve, 650));

    const orderNumber = Math.floor(5000 + Math.random() * 4999);
    const orderId = `YBY-2026-${orderNumber}`;
    const { customer, items, subtotal, shippingCost, discount, total } = payload;

    const shippingSummary = [
      `${customer.street}, ${customer.number}`,
      customer.complement ? `(${customer.complement})` : '',
      `${customer.neighborhood}, ${customer.city} - ${customer.state}`,
      `CEP ${customer.cep.slice(0, 5)}-${customer.cep.slice(5)}`,
    ]
      .filter(Boolean)
      .join(' · ');

    const isPix = customer.paymentMethod === 'pix';
    const txid = `EFI${Date.now().toString(36).toUpperCase()}${orderNumber}`;

    const order: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: isPix ? 'awaiting_payment' : 'paid',
      paymentMethod: customer.paymentMethod,
      subtotal,
      shippingCost,
      discount,
      total,
      customerName: customer.fullName,
      customerEmail: customer.email,
      shippingSummary,
      items: items.map((item) => ({
        productId: item.productId,
        title: item.title,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        image: item.image,
      })),
      ...(isPix
        ? {
            pix: {
              txid,
              copiaECola: buildMockPixCopiaECola(orderId, total),
              expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
            },
          }
        : {
            cardSummary: {
              brand: detectCardBrand(customer.cardNumber ?? ''),
              last4: (customer.cardNumber ?? '0000').replace(/\D/g, '').slice(-4) || '0000',
              installments: customer.cardInstallments ?? 1,
            },
          }),
    };

    saveOrderToHistory(order);
    return order;
  }

  async confirmPixPayment(_txid: string): Promise<'paid' | 'awaiting_payment'> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return 'paid';
  }
}

class ExternalEfiCheckoutAdapter implements CheckoutAdapter {
  readonly mode = 'efi-remote' as const;
  private readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error('Não foi possível processar o pagamento no gateway.');
    }
    const order = (await response.json()) as Order;
    saveOrderToHistory(order);
    return order;
  }

  async confirmPixPayment(txid: string): Promise<'paid' | 'awaiting_payment'> {
    const response = await fetch(`${this.endpoint}/pix/${encodeURIComponent(txid)}`);
    if (!response.ok) return 'awaiting_payment';
    const data = (await response.json()) as { status: 'paid' | 'awaiting_payment' };
    return data.status;
  }
}

export const checkoutService: CheckoutAdapter = siteConfig.features.useExternalCheckout
  ? new ExternalEfiCheckoutAdapter(siteConfig.env.checkoutApiUrl)
  : new MockEfiCheckoutAdapter();
