import { api } from "#/lib/api"

export type OrderStatus =
  | "PAID"
  | "PREPARING"
  | "SHIPPING"
  | "READY_FOR_PICKUP"
  | "DELIVERED"
  | "INVOICED"

export type DeliveryMethod = "DELIVERY" | "PICKUP"

export interface OrderItem {
  id: string
  sku: string
  productName: string
  brand: string | null
  reference: string | null
  color: string | null
  imageUrl: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface OrderAddress {
  label: string | null
  street: string | null
  details: string | null
  city: string | null
}

export interface OrderSummary {
  id: string
  orderNumber: string
  status: OrderStatus
  deliveryMethod: DeliveryMethod
  total: number
  currency: string
  createdAt: string
  itemCount: number
}

export interface OrderDetail {
  id: string
  orderNumber: string
  status: OrderStatus
  deliveryMethod: DeliveryMethod
  recipientName: string | null
  contactPhone: string | null
  address: OrderAddress | null
  subtotal: number
  shippingCost: number
  total: number
  currency: string
  paidAt: string | null
  createdAt: string
  items: OrderItem[]
}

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

interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

export function formatCop(value: number): string {
  return copFormatter.format(value)
}

export async function fetchOrders(): Promise<OrderSummary[]> {
  const result = await api.get<PageResponse<OrderSummary>>(
    "/orders?page=0&size=50",
  )
  return result.content
}

export function fetchOrder(id: string): Promise<OrderDetail> {
  return api.get<OrderDetail>(`/orders/${id}`)
}

export function createMockPaidOrder(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  return api.post<CheckoutResult>("/checkout/mock-pay", input)
}
