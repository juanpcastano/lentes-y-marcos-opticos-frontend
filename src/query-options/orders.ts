import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import { createMockPaidOrder, fetchOrder, fetchOrders } from "#/services/orders"
import type {
  CheckoutInput,
  CheckoutResult,
  OrderDetail,
  OrderSummary,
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

/** Checkout temporal: confirma el pago mock e invalida la lista de pedidos. */
export function useCreateMockPaidOrder() {
  const queryClient = useQueryClient()
  return useMutation<CheckoutResult, Error, CheckoutInput>({
    mutationFn: createMockPaidOrder,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY })
    },
  })
}
