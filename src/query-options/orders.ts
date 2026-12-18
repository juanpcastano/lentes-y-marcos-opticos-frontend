import { queryOptions } from "@tanstack/react-query"
import {
  fetchOrder,
  fetchOrders,
  fetchPendingPayments,
} from "#/services/orders"
import type {
  OrderDetail,
  OrderSummary,
  PendingPayment,
} from "#/services/orders"

export const ORDERS_QUERY_KEY = ["orders"] as const
export const ORDER_QUERY_KEY = (id: string) => ["orders", id] as const

export default function createOrdersQueryOptions() {
  return queryOptions<OrderSummary[]>({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: fetchOrders,
  })
}

export function createOrderQueryOptions(id: string) {
  return queryOptions<OrderDetail>({
    queryKey: ORDER_QUERY_KEY(id),
    queryFn: () => fetchOrder(id),
  })
}

export const PENDING_PAYMENTS_QUERY_KEY = ["pending-payments"] as const

export function createPendingPaymentsQueryOptions() {
  return queryOptions<PendingPayment[]>({
    queryKey: PENDING_PAYMENTS_QUERY_KEY,
    queryFn: fetchPendingPayments,
  })
}
