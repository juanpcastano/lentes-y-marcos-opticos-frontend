// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AddressFormDialog } from "#/components/address-form"

vi.mock("#/services/cities", () => ({
  fetchCities: vi.fn().mockResolvedValue([
    {
      id: "city-1",
      name: "Cali",
      department: "Valle del Cauca",
      active: true,
      isDefault: true,
    },
    {
      id: "city-2",
      name: "Buga",
      department: "Valle del Cauca",
      active: true,
      isDefault: false,
    },
  ]),
  listAdminCities: vi.fn(),
  createAdminCity: vi.fn(),
  updateAdminCity: vi.fn(),
  deleteAdminCity: vi.fn(),
}))

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub

afterEach(() => {
  cleanup()
})

function renderDialog(onOpenChange = vi.fn()) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <AddressFormDialog open onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  )
  return onOpenChange
}

describe("AddressFormDialog select", () => {
  it("no cierra el diálogo al elegir una ciudad", async () => {
    const onOpenChange = renderDialog()
    const trigger = await screen.findByRole("button", { name: "Ciudad" })
    fireEvent.click(trigger)
    const option = await screen.findByRole("option", { name: "Cali" })
    fireEvent.pointerDown(option)
    fireEvent.click(option)

    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    expect(screen.getByRole("dialog")).toBeTruthy()
  })

  it("no cierra el diálogo al cerrar el select con un clic fuera", async () => {
    const onOpenChange = renderDialog()
    const trigger = await screen.findByRole("button", { name: "Ciudad" })
    fireEvent.click(trigger)
    await screen.findByRole("option", { name: "Cali" })

    fireEvent.pointerDown(screen.getByText("Nueva dirección"))

    await waitFor(() => {
      expect(screen.queryByRole("option", { name: "Cali" })).toBeNull()
    })
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    expect(screen.getByRole("dialog")).toBeTruthy()
  })

  it("no cierra el diálogo al presionar Escape con el select abierto", async () => {
    const onOpenChange = renderDialog()
    const trigger = await screen.findByRole("button", { name: "Ciudad" })
    fireEvent.click(trigger)
    await screen.findByRole("option", { name: "Cali" })

    fireEvent.keyDown(document, { key: "Escape" })

    await waitFor(() => {
      expect(screen.queryByRole("option", { name: "Cali" })).toBeNull()
    })
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    expect(screen.getByRole("dialog")).toBeTruthy()
  })

  it("preselecciona la ciudad predeterminada", async () => {
    renderDialog()

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Ciudad" }).textContent,
      ).toContain("Cali")
    })
  })
})
