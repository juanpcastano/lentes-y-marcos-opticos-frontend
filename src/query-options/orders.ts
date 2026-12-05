import { queryOptions } from "@tanstack/react-query"
import { fetchOrder, fetchOrders } from "#/services/orders"
import type { OrderDetail, OrderSummary } from "#/services/orders"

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
