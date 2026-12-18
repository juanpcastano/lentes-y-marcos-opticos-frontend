// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { RouteComponent } from "#/routes/_main-layout/_authenticated/checkout"
import type * as CartModule from "#/services/cart"

vi.mock("#/services/cart", async (importOriginal) => {
  const actual = await importOriginal<typeof CartModule>()
  return {
    ...actual,
    fetchCart: vi.fn().mockResolvedValue({
      id: "cart",
      items: [],
      unavailableItems: [],
      subtotal: 0,
    }),
    clearCart: vi.fn(),
  }
})

vi.mock("#/services/addresses", () => ({
  fetchAddresses: vi.fn().mockResolvedValue([]),
  addAddress: vi.fn(),
  updateAddress: vi.fn(),
  deleteAddress: vi.fn(),
  setDefaultAddress: vi.fn(),
}))

vi.mock("#/components/address-form", () => ({
  AddressFormDialog: () => null,
}))
vi.mock("#/components/checkout/wompi-mock-dialog", () => ({
  WompiMockDialog: () => null,
}))
vi.mock("#/components/checkout/checkout-changes-dialog", () => ({
  CheckoutChangesDialog: () => null,
}))
vi.mock("#/components/welcome-overlay", () => ({
  WelcomeOverlay: () => null,
}))

afterEach(() => {
  cleanup()
})

describe("checkout", () => {
  it("redirige a /cart cuando el carrito está vacío", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    const rootRoute = createRootRoute()
    const checkoutRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/checkout",
      component: RouteComponent,
    })
    const cartRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/cart",
      component: () => null,
    })
    const router = createRouter({
      routeTree: rootRoute.addChildren([checkoutRoute, cartRoute]),
      context: { queryClient },
      history: createMemoryHistory({ initialEntries: ["/checkout"] }),
    })
    await router.load()

    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/cart")
    })
  })
})
