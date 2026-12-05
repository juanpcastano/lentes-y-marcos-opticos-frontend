import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  cancelCheckoutSession,
  completeMockCheckout,
  createCheckoutSession,
  validateCheckoutSession,
} from "#/services/checkout"
import type {
  CheckoutInput,
  CheckoutResult,
  CheckoutSession,
} from "#/services/checkout"
import { CART_QUERY_KEY } from "#/query-options/cart"
import { ORDERS_QUERY_KEY } from "#/query-options/orders"

export function useCreateCheckoutSession() {
  const queryClient = useQueryClient()
  return useMutation<CheckoutSession, Error, CheckoutInput>({
    mutationFn: createCheckoutSession,
    onSuccess: async () => {
      // El backend actualiza el precio local; el carrito se recarga.
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
    },
    onError: async () => {
      // Si el carrito ya no es válido, reflejarlo en la UI.
      await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
    },
  })
}

/** Revalidación previa al pago; no crea pedido ni pago. */
export function useValidateCheckoutSession() {
  return useMutation<CheckoutSession, Error, string>({
    mutationFn: validateCheckoutSession,
  })
}

export function useCancelCheckoutSession() {
  return useMutation<void, Error, string>({
    mutationFn: cancelCheckoutSession,
  })
}

export function useCompleteMockCheckout() {
  const queryClient = useQueryClient()
  return useMutation<CheckoutResult, Error, string>({
    mutationFn: completeMockCheckout,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY })
    },
  })
}
