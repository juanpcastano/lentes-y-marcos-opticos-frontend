import { api, getAccessToken } from "#/lib/api"
import type {
  DeliveryMethod,
  OrderAddress,
  OrderStatus,
} from "#/services/orders"

export type CheckoutSessionStatus =
  "OPEN" | "PAYMENT_PENDING" | "COMPLETED" | "EXPIRED" | "CANCELLED"

export type PaymentMode = "MOCK" | "WOMPI"
export type PaymentStatus =
  "PENDING" | "APPROVED" | "DECLINED" | "VOIDED" | "ERROR" | "CANCELLED"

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

export interface WompiCheckout {
  publicKey: string
  reference: string
  sessionReference: string
  amountInCents: number
  currency: string
  integritySignature: string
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
  paymentStatus: PaymentStatus | null
  paymentReference: string | null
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

export function startWompiPayment(reference: string): Promise<WompiCheckout> {
  return api.post<WompiCheckout>(`/checkout/sessions/${reference}/payment`)
}

export function registerWompiTransaction(
  sessionReference: string,
  paymentReference: string,
  transactionId: string,
): Promise<void> {
  return api.post<void>(
    `/checkout/sessions/${sessionReference}/payment-transaction`,
    { paymentReference, transactionId },
  )
}

/** Cancela una sesión que el usuario abandonó desde el checkout. */
export function cancelCheckoutSession(reference: string): Promise<void> {
  return api.post<void>(`/checkout/sessions/${reference}/cancel`)
}

export function cancelWompiPayment(
  sessionReference: string,
  paymentReference: string,
): Promise<void> {
  return api.post<void>(
    `/checkout/sessions/${encodeURIComponent(sessionReference)}/payment/${encodeURIComponent(paymentReference)}/cancel`,
  )
}

/**
 * Intenta cancelar una sesión cuando el navegador está saliendo. `keepalive`
 * permite que la solicitud continúe durante el cierre de la página.
 */
export function cancelCheckoutSessionOnExit(
  reference: string,
  paymentReference?: string,
): void {
  const headers: Record<string, string> = {}
  const accessToken = getAccessToken()
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const path = paymentReference
    ? `/api/checkout/sessions/${encodeURIComponent(reference)}/payment/${encodeURIComponent(paymentReference)}/cancel`
    : `/api/checkout/sessions/${encodeURIComponent(reference)}/cancel`
  void fetch(path, {
    method: "POST",
    headers,
    credentials: "include",
    keepalive: true,
  }).catch(() => {
    // La expiración backend cubre los casos en que el navegador no puede
    // completar esta solicitud.
  })

  if (paymentReference) {
    void fetch(
      `/api/checkout/sessions/${encodeURIComponent(reference)}/cancel`,
      {
        method: "POST",
        headers,
        credentials: "include",
        keepalive: true,
      },
    ).catch(() => {
      // La expiración backend cubre los casos en que el navegador no puede
      // completar esta solicitud.
    })
  }
}

/**
 * Completa una sesión ya validada con el pago simulado de desarrollo. En
 * producción queda desactivado; solo está disponible con
 * CHECKOUT_MOCK_PAYMENT_ENABLED=true.
 */
export function completeMockCheckout(
  reference: string,
): Promise<CheckoutResult> {
  return api.post<CheckoutResult>(`/checkout/sessions/${reference}/mock-pay`)
}
