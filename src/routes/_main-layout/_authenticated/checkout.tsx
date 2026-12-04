import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { MapPin, Plus, Store } from "lucide-react"
import createCartQueryOptions, { CART_QUERY_KEY } from "#/query-options/cart"
import createAddressesQueryOptions from "#/query-options/addresses"
import { useCreateMockPaidOrder } from "#/query-options/orders"
import { cartLineKey, clearCart } from "#/services/cart"
import { formatCop } from "#/services/orders"
import type { CheckoutResult, DeliveryMethod } from "#/services/orders"
import { AddressFormDialog } from "#/components/address-form"
import { WompiMockDialog } from "#/components/checkout/wompi-mock-dialog"
import { WelcomeOverlay } from "#/components/welcome-overlay"
import { Button } from "#/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card"
import { Label } from "#/components/ui/label"
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group"
import { Separator } from "#/components/ui/separator"
import { toast } from "#/hooks/use-toast"

export const Route = createFileRoute("/_main-layout/_authenticated/checkout")({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: cart, isLoading: cartLoading } = useQuery(
    createCartQueryOptions(),
  )
  const { data: addresses = [], isLoading: addressesLoading } = useQuery(
    createAddressesQueryOptions(),
  )
  const createOrder = useCreateMockPaidOrder()

  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("DELIVERY")
  const [selectedAddressId, setSelectedAddressId] = useState("")
  const [addressFormOpen, setAddressFormOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<CheckoutResult | null>(
    null,
  )
  const orderSuccessRef = useRef(false)

  useEffect(() => {
    if (
      !cartLoading &&
      cart &&
      cart.items.length === 0 &&
      !orderSuccessRef.current
    ) {
      navigate({ to: "/cart" })
    }
  }, [cart, cartLoading, navigate])

  useEffect(() => {
    if (!completedOrder) return
    const timer = window.setTimeout(() => {
      navigate({
        to: "/myaccount/orders/$id",
        params: { id: completedOrder.orderId },
      })
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [completedOrder, navigate])

  useEffect(() => {
    if (deliveryMethod !== "DELIVERY") return
    if (selectedAddressId) {
      const selected = addresses.find(
        (address) => address.id === selectedAddressId,
      )
      if (selected && !selected.cityActive) {
        setSelectedAddressId("")
      }
      return
    }
    const usable = addresses.filter((address) => address.cityActive)
    if (usable.length > 0) {
      const defaultAddress = usable.find((address) => address.isDefault)
      setSelectedAddressId(defaultAddress?.id ?? usable[0].id)
    }
  }, [addresses, deliveryMethod, selectedAddressId])

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId && address.cityActive,
  )
  const hasUnusableAddresses = addresses.some((address) => !address.cityActive)
  const needsAddress = deliveryMethod === "DELIVERY"
  const canPay =
    !!cart &&
    cart.items.length > 0 &&
    (!needsAddress || !!selectedAddress) &&
    !createOrder.isPending

  function handlePay() {
    if (!cart || cart.items.length === 0) return
    if (needsAddress && !selectedAddress) {
      toast({
        variant: "destructive",
        title: "Selecciona una dirección de entrega",
        description: hasUnusableAddresses
          ? "Tu ciudad ya no está disponible para domicilio. Actualiza la dirección para continuar."
          : undefined,
      })
      return
    }
    setPaymentOpen(true)
  }

  function handleConfirmPayment() {
    if (!cart) return
    createOrder.mutate(
      {
        items: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        deliveryMethod,
        addressId: needsAddress ? selectedAddressId : undefined,
      },
      {
        onSuccess: async (result) => {
          orderSuccessRef.current = true
          setPaymentOpen(false)
          setCompletedOrder(result)
          await clearCart()
          await queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
        },
        onError: (error) => {
          setPaymentOpen(false)
          toast({
            variant: "destructive",
            title: "No se pudo procesar el pedido",
            description: error.message,
          })
        },
      },
    )
  }

  if (completedOrder) {
    return (
      <WelcomeOverlay
        open
        title="¡Pedido confirmado!"
        subtitle={`Pedido ${completedOrder.orderNumber} pagado. Te llevamos al detalle…`}
      />
    )
  }

  if (cartLoading || addressesLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-64 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!cart) return null

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">
          Finalizar compra
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Revisa tus datos de entrega y confirma el pago.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Método de entrega</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={deliveryMethod}
              onValueChange={(value) =>
                setDeliveryMethod(value as DeliveryMethod)
              }
              className="grid gap-3 sm:grid-cols-2"
            >
              <Label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <RadioGroupItem value="DELIVERY" className="mt-1" />
                <div className="grid gap-0.5">
                  <span className="flex items-center gap-2 font-medium">
                    <MapPin className="size-4" />
                    Domicilio
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Entrega en la dirección que elijas.
                  </span>
                </div>
              </Label>
              <Label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <RadioGroupItem value="PICKUP" className="mt-1" />
                <div className="grid gap-0.5">
                  <span className="flex items-center gap-2 font-medium">
                    <Store className="size-4" />
                    Recoger en tienda
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Te avisaremos cuando esté listo.
                  </span>
                </div>
              </Label>
            </RadioGroup>
          </CardContent>
        </Card>

        {needsAddress ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dirección de entrega</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {addresses.length > 0 ? (
                <RadioGroup
                  value={selectedAddressId}
                  onValueChange={setSelectedAddressId}
                >
                  {addresses.map((address) => (
                    <Label
                      key={address.id}
                      className={`flex items-start gap-3 rounded-lg border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5 ${
                        address.cityActive
                          ? "cursor-pointer"
                          : "cursor-not-allowed opacity-60"
                      }`}
                    >
                      <RadioGroupItem
                        value={address.id}
                        className="mt-1"
                        disabled={!address.cityActive}
                      />
                      <div className="grid gap-0.5">
                        <span className="font-medium">{address.label}</span>
                        <span className="text-sm text-muted-foreground">
                          {address.street}
                          {address.details ? `, ${address.details}` : ""}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {address.cityName}
                        </span>
                        {!address.cityActive && (
                          <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                            Ciudad no disponible para entrega
                          </span>
                        )}
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Todavía no tienes direcciones guardadas.
                </p>
              )}
              {hasUnusableAddresses && (
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  Tienes direcciones en ciudades que ya no están disponibles
                  para entrega. Actualízalas en{" "}
                  <Link
                    to="/myaccount/addresses"
                    className="font-medium underline"
                  >
                    Mi cuenta → Direcciones
                  </Link>
                  .
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit gap-2"
                onClick={() => setAddressFormOpen(true)}
              >
                <Plus className="size-4" />
                Agregar dirección
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recogida en la óptica</CardTitle>
            </CardHeader>
            <CardContent className="flex items-start gap-3">
              <Store className="mt-0.5 size-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                Te avisaremos cuando el pedido esté listo para recoger.
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen del pedido</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {cart.items.map((item) => (
              <div
                key={cartLineKey(item.productId)}
                className="flex items-start justify-between gap-4 text-sm"
              >
                <span className="text-muted-foreground">
                  {item.name}{" "}
                  <span className="text-muted-foreground/70">
                    x {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatCop(item.lineTotal)}
                </span>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="tabular-nums">{formatCop(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Envío</span>
              <span className="tabular-nums">{formatCop(0)}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="font-medium">Total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatCop(cart.subtotal)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Button
          size="lg"
          className="w-full"
          disabled={!canPay}
          onClick={handlePay}
        >
          Pagar con Wompi
        </Button>
      </div>

      <AddressFormDialog
        open={addressFormOpen}
        onOpenChange={setAddressFormOpen}
        onSaved={(saved) => setSelectedAddressId(saved.id)}
      />
      <WompiMockDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        total={cart.subtotal}
        pending={createOrder.isPending}
        onConfirm={handleConfirmPayment}
      />
    </div>
  )
}
