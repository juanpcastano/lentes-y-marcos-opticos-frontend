// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { CheckoutChangesDialog } from "#/components/checkout/checkout-changes-dialog"
import type { CheckoutSession } from "#/services/checkout"

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub

afterEach(() => {
  cleanup()
})

const session: CheckoutSession = {
  reference: "LM-TEST",
  status: "OPEN",
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  deliveryMethod: "PICKUP",
  address: null,
  items: [
    {
      id: "item-1",
      productId: "product-1",
      sku: "SKU-1",
      name: "Aviator",
      brand: "Ray-Ban",
      reference: "RB-1",
      color: "Negro",
      imageUrl: null,
      unitPrice: 120,
      previousUnitPrice: 100,
      quantity: 2,
      requestedQuantity: 3,
      availableQuantity: 2,
      lineTotal: 240,
    },
  ],
  subtotal: 240,
  shippingCost: 0,
  total: 240,
  previousTotal: 300,
  amountInCents: 24000,
  currency: "COP",
  priceChanged: true,
  quantityAdjusted: true,
  warnings: [
    {
      code: "PRICE_CHANGED",
      message: "El precio de Aviator cambió",
      productId: "product-1",
      sku: "SKU-1",
    },
    {
      code: "QUANTITY_ADJUSTED",
      message: "La cantidad de Aviator se ajustó",
      productId: "product-1",
      sku: "SKU-1",
    },
  ],
  paymentMode: "MOCK",
  paymentStatus: null,
  paymentReference: null,
  orderId: null,
  orderNumber: null,
}

describe("CheckoutChangesDialog", () => {
  it("muestra los cambios y permite continuar con el nuevo total", () => {
    const onContinue = vi.fn()
    render(
      <CheckoutChangesDialog
        open
        onOpenChange={vi.fn()}
        session={session}
        pending={false}
        onContinue={onContinue}
        onBackToCart={vi.fn()}
      />,
    )

    expect(screen.getByText("Actualizamos tu pedido")).toBeTruthy()
    expect(screen.getByText(/Solo quedan 2 unidades de/)).toBeTruthy()
    expect(screen.getByText("Nuevo total")).toBeTruthy()

    fireEvent.click(
      screen.getByRole("button", {
        name: "Continuar y pagar",
      }),
    )
    expect(onContinue).toHaveBeenCalledOnce()
  })

  it("muestra el cambio de precio", () => {
    render(
      <CheckoutChangesDialog
        open
        onOpenChange={vi.fn()}
        session={session}
        pending={false}
        onContinue={vi.fn()}
        onBackToCart={vi.fn()}
      />,
    )

    expect(screen.getByText(/El precio de/)).toBeTruthy()
    expect(screen.getByText(/cambió de/)).toBeTruthy()
  })

  it("permite volver al carrito", () => {
    const onBackToCart = vi.fn()
    render(
      <CheckoutChangesDialog
        open
        onOpenChange={vi.fn()}
        session={session}
        pending={false}
        onContinue={vi.fn()}
        onBackToCart={onBackToCart}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Revisar carrito" }))
    expect(onBackToCart).toHaveBeenCalledOnce()
  })

  it("deshabilita las acciones mientras valida", () => {
    render(
      <CheckoutChangesDialog
        open
        onOpenChange={vi.fn()}
        session={session}
        pending
        onContinue={vi.fn()}
        onBackToCart={vi.fn()}
      />,
    )

    const continueButton = screen.getByRole("button", {
      name: "Validando...",
    })
    const backButton = screen.getByRole("button", {
      name: "Revisar carrito",
    })
    expect(continueButton).toHaveProperty("disabled", true)
    expect(backButton).toHaveProperty("disabled", true)
  })
})
