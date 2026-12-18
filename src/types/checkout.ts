import { z } from 'zod';

export const PaymentMethodSchema = z.enum(['pix', 'card']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const CheckoutFormSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Informe seu nome completo'),
    email: z.string().trim().email('Informe um e-mail válido'),
    cpf: z
      .string()
      .trim()
      .transform((val) => val.replace(/\D/g, ''))
      .refine((val) => val.length === 11, 'CPF deve conter 11 dígitos'),
    phone: z
      .string()
      .trim()
      .transform((val) => val.replace(/\D/g, ''))
      .refine((val) => val.length >= 10 && val.length <= 11, 'Informe um telefone com DDD'),
    cep: z
      .string()
      .trim()
      .transform((val) => val.replace(/\D/g, ''))
      .refine((val) => val.length === 8, 'CEP deve conter 8 dígitos'),
    street: z.string().trim().min(3, 'Informe o endereço'),
    number: z.string().trim().min(1, 'Informe o número'),
    complement: z.string().trim().optional(),
    neighborhood: z.string().trim().min(2, 'Informe o bairro'),
    city: z.string().trim().min(2, 'Informe a cidade'),
    state: z
      .string()
      .trim()
      .length(2, 'UF com 2 letras')
      .transform((v) => v.toUpperCase()),
    paymentMethod: PaymentMethodSchema,
    cardHolder: z.string().trim().optional(),
    cardNumber: z.string().trim().optional(),
    cardExpiry: z.string().trim().optional(),
    cardCvv: z.string().trim().optional(),
    cardInstallments: z.number().int().min(1).max(12).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'card') {
      const digits = (data.cardNumber ?? '').replace(/\D/g, '');
      if (digits.length < 13 || digits.length > 19) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardNumber'],
          message: 'Número do cartão inválido',
        });
      }
      if (!data.cardHolder || data.cardHolder.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardHolder'],
          message: 'Informe o nome impresso no cartão',
        });
      }
      if (!/^\d{2}\/\d{2}$/.test(data.cardExpiry ?? '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardExpiry'],
          message: 'Validade no formato MM/AA',
        });
      }
      const cvv = (data.cardCvv ?? '').replace(/\D/g, '');
      if (cvv.length < 3 || cvv.length > 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cardCvv'],
          message: 'CVV inválido',
        });
      }
    }
  });

export type CheckoutFormValues = z.infer<typeof CheckoutFormSchema>;

export interface OrderItem {
  productId: string;
  title: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface PixChargeData {
  txid: string;
  copiaECola: string;
  expiresAt: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  items: OrderItem[];
  customerName: string;
  customerEmail: string;
  shippingSummary: string;
  pix?: PixChargeData;
  cardSummary?: {
    brand: string;
    last4: string;
    installments: number;
  };
}
