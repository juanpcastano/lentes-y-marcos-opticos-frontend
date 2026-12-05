import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { Loader2, MapPin, Plus, Store } from "lucide-react"
import createCartQueryOptions, { CART_QUERY_KEY } from "#/query-options/cart"
import createAddressesQueryOptions from "#/query-options/addresses"
import {
  useCancelCheckoutSession,
  useCompleteMockCheckout,
  useCreateCheckoutSession,
  useValidateCheckoutSession,
} from "#/query-options/checkout"
import { cartLineKey, clearCart } from "#/services/cart"
import { formatCop } from "#/services/orders"
import type { DeliveryMethod } from "#/services/orders"
import type {
  CheckoutInput,
  CheckoutResult,
  CheckoutSession,
} from "#/services/checkout"
import { ApiError } from "#/lib/api"
import { AddressFormDialog } from "#/components/address-form"
import { WompiMockDialog } from "#/components/checkout/wompi-mock-dialog"
import { CheckoutChangesDialog } from "#/components/checkout/checkout-changes-dialog"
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

export function RouteComponent() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: cart, isLoading: cartLoading } = useQuery(
    createCartQueryOptions(),
  )
  const { data: addresses = [], isLoading: addressesLoading } = useQuery(
    createAddressesQueryOptions(),
  )
  const createSession = useCreateCheckoutSession()
  const validateSession = useValidateCheckoutSession()
  const completeMock = useCompleteMockCheckout()
  const { mutate: cancelSession } = useCancelCheckoutSession()

  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("DELIVERY")
  const [selectedAddressId, setSelectedAddressId] = useState("")
  const [addressFormOpen, setAddressFormOpen] = useState(false)
  const [session, setSession] = useState<CheckoutSession | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<CheckoutResult | null>(
    null,
  )
  const orderSuccessRef = useRef(false)
  const sessionRef = useRef<CheckoutSession | null>(null)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  useEffect(() => {
    return () => {
      const current = sessionRef.current
      if (current && !orderSuccessRef.current) {
        cancelSession(current.reference)
      }
    }
  }, [cancelSession])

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

  // Cambiar entrega o dirección invalida la sesión ya cotizada.
  useEffect(() => {
    const current = sessionRef.current
    if (current) {
      cancelSession(current.reference)
      sessionRef.current = null
    }
    setSession(null)
    setReviewOpen(false)
  }, [deliveryMethod, selectedAddressId, cancelSession])

  const selectedAddress = addresses.find(
    (address) => address.id === selectedAddressId && address.cityActive,
  )
  const hasUnusableAddresses = addresses.some((address) => !address.cityActive)
  const needsAddress = deliveryMethod === "DELIVERY"
  const busy = createSession.isPending || validateSession.isPending
  const canPay =
    !!cart &&
    cart.items.length > 0 &&
    (!needsAddress || !!selectedAddress) &&
    !busy &&
    !completeMock.isPending

  function checkoutInput(): CheckoutInput | null {
    if (!cart || cart.items.length === 0) return null
    if (needsAddress && !selectedAddress) return null
    return {
      items: cart.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      deliveryMethod,
      addressId: needsAddress ? selectedAddressId : undefined,
    }
  }

  function openPayment(nextSession: CheckoutSession) {
    if (nextSession.paymentMode === "WOMPI") {
      toast({
        title: "Pago con Wompi",
        description: "La pasarela real se habilita en la siguiente fase.",
      })
      return
    }
    setPaymentOpen(true)
  }

  function cancelCurrentSession() {
    const current = sessionRef.current
    if (current) {
      cancelSession(current.reference)
      sessionRef.current = null
    }
    setSession(null)
    setReviewOpen(false)
    setPaymentOpen(false)
  }

  /** Verifica stock/precio justo antes de abrir el pago. */
  function startPayment(nextSession: CheckoutSession) {
    validateSession.mutate(nextSession.reference, {
      onSuccess: (validated) => {
        setSession(validated)
        setReviewOpen(false)
        openPayment(validated)
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) {
          cancelSession(nextSession.reference)
          const input = checkoutInput()
          if (!input) {
            toast({
              variant: "destructive",
              title: "Revisa tu carrito",
              description: "El pedido cambió y el carrito ya no es válido.",
            })
            return
          }
          createSession.mutate(input, {
            onSuccess: (updated) => {
              setSession(updated)
              if (updated.warnings.length > 0) {
                setReviewOpen(true)
              } else {
                openPayment(updated)
              }
            },
            onError: (createError) => {
              toast({
                variant: "destructive",
                title: "No pudimos actualizar el pedido",
                description: createError.message,
              })
            },
          })
          return
        }
        toast({
          variant: "destructive",
          title: "No pudimos iniciar el pago",
          description: error.message,
        })
      },
    })
  }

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
    const input = checkoutInput()
    if (!input) return
    createSession.mutate(input, {
      onSuccess: (nextSession) => {
        setSession(nextSession)
        if (nextSession.warnings.length > 0) {
          setReviewOpen(true)
        } else {
          startPayment(nextSession)
        }
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "No pudimos validar el pedido",
          description: error.message,
        })
      },
    })
  }

  function handleContinue() {
    if (!session) return
    startPayment(session)
  }

  function handleBackToCart() {
    cancelCurrentSession()
    navigate({ to: "/cart" })
  }

  function handleConfirmPayment() {
    if (!session) return
    completeMock.mutate(session.reference, {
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
    })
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

  const summaryLines = session
    ? session.items.map((item) => ({
        key: item.productId ?? item.sku,
        name: item.name,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      }))
    : cart.items.map((item) => ({
        key: cartLineKey(item.productId),
        name: item.name,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      }))
  const summarySubtotal = session?.subtotal ?? cart.subtotal
  const summaryShipping = session?.shippingCost ?? 0
  const summaryTotal = session?.total ?? cart.subtotal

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
            {summaryLines.map((item) => (
              <div
                key={item.key}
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
              <span className="tabular-nums">{formatCop(summarySubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Envío</span>
              <span className="tabular-nums">{formatCop(summaryShipping)}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="font-medium">Total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatCop(summaryTotal)}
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
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Validando...
            </>
          ) : (
            "Pagar con Wompi"
          )}
        </Button>
      </div>

      <AddressFormDialog
        open={addressFormOpen}
        onOpenChange={setAddressFormOpen}
        onSaved={(saved) => setSelectedAddressId(saved.id)}
      />
      <CheckoutChangesDialog
        open={reviewOpen}
        onOpenChange={(open) => {
          if (!open) cancelCurrentSession()
        }}
        session={session}
        pending={validateSession.isPending || createSession.isPending}
        onContinue={handleContinue}
        onBackToCart={handleBackToCart}
      />
      <WompiMockDialog
        open={paymentOpen && !!session}
        onOpenChange={(open) => {
          if (!open && !completeMock.isPending && !orderSuccessRef.current) {
            cancelCurrentSession()
          }
        }}
        total={session?.total ?? cart.subtotal}
        pending={completeMock.isPending}
        onConfirm={handleConfirmPayment}
      />
    </div>
  )
}
