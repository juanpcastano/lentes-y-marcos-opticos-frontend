import { api } from "#/lib/api"
import type {
  DeliveryMethod,
  OrderAddress,
  OrderStatus,
} from "#/services/orders"

export type CheckoutSessionStatus =
  "OPEN" | "COMPLETED" | "EXPIRED" | "CANCELLED"

export type PaymentMode = "MOCK" | "WOMPI"

export type CheckoutWarningCode = "PRICE_CHANGED" | "QUANTITY_ADJUSTED"

export interface CheckoutItemInput {
  productId: string
  quantity: number
}

export interface CheckoutInput {
  items: CheckoutItemInput[]
  deliveryMethod: DeliveryMethod
  addressId?: string
}

export interface CheckoutResult {
  orderId: string
  orderNumber: string
  status: OrderStatus
  total: number
  currency: string
}

export interface CheckoutSessionLine {
  id: string
  productId: string | null
  sku: string
  name: string
  brand: string | null
  reference: string | null
  color: string | null
  imageUrl: string | null
  unitPrice: number
  previousUnitPrice: number | null
  quantity: number
  requestedQuantity: number
  availableQuantity: number
  lineTotal: number
}

export interface CheckoutWarning {
  code: CheckoutWarningCode
  message: string
  productId: string | null
  sku: string | null
}

export interface CheckoutSession {
  reference: string
  status: CheckoutSessionStatus
  expiresAt: string
  deliveryMethod: DeliveryMethod
  address: OrderAddress | null
  items: CheckoutSessionLine[]
  subtotal: number
  shippingCost: number
  total: number
  previousTotal: number
  amountInCents: number
  currency: string
  priceChanged: boolean
  quantityAdjusted: boolean
  warnings: CheckoutWarning[]
  paymentMode: PaymentMode
  orderId: string | null
  orderNumber: string | null
}

/** Valida el carrito contra Softix y deja una sesión lista para pagar. */
export function createCheckoutSession(
  input: CheckoutInput,
): Promise<CheckoutSession> {
  return api.post<CheckoutSession>("/checkout/sessions", input)
}

export function fetchCheckoutSession(
  reference: string,
): Promise<CheckoutSession> {
  return api.get<CheckoutSession>(`/checkout/sessions/${reference}`)
}

/**
 * Revalida stock y precio justo antes de abrir el pago. Si falla, no se debe
 * iniciar el cobro.
 */
export function validateCheckoutSession(
  reference: string,
): Promise<CheckoutSession> {
  return api.post<CheckoutSession>(`/checkout/sessions/${reference}/validate`)
}

/** Cancela una sesión que el usuario abandonó desde el checkout. */
export function cancelCheckoutSession(reference: string): Promise<void> {
  return api.post<void>(`/checkout/sessions/${reference}/cancel`)
}

/**
 * Completa una sesión ya validada con el pago simulado de desarrollo. En
 * producción queda desactivado hasta conectar Wompi en la Fase 5.
 */
export function completeMockCheckout(
  reference: string,
): Promise<CheckoutResult> {
  return api.post<CheckoutResult>(`/checkout/sessions/${reference}/mock-pay`)
}
