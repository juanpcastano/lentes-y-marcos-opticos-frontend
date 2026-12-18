import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useState } from "react"
import { PackageOpen, MapPin, RefreshCw, Store } from "lucide-react"
import {
  createPendingPaymentsQueryOptions,
  default as createOrdersQueryOptions,
} from "#/query-options/orders"
import { formatCop, reconcilePendingPayments } from "#/services/orders"
import type { OrderSummary, PendingPayment } from "#/services/orders"
import { OrderStatusBadge } from "#/components/orders/order-status-badge"
import {
  DELIVERY_METHOD_LABELS,
  isActiveOrderStatus,
} from "#/components/orders/order-status"
import { Card, CardContent, CardHeader } from "#/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs"
import { Button } from "#/components/ui/button"

export const Route = createFileRoute(
  "/_main-layout/_authenticated/myaccount/orders/",
)({
  component: RouteComponent,
})

function RouteComponent() {
  const [refreshCooldown, setRefreshCooldown] = useState(false)
  const [refreshAnimating, setRefreshAnimating] = useState(false)
  const {
    data: orders = [],
    isLoading,
    isFetching: isFetchingOrders,
    refetch: refetchOrders,
    error,
  } = useQuery(createOrdersQueryOptions())
  const {
    data: pendingPayments = [],
    isLoading: pendingPaymentsLoading,
    isFetching: isFetchingPendingPayments,
    refetch: refetchPendingPayments,
  } = useQuery(createPendingPaymentsQueryOptions())

  const refreshing = isFetchingOrders || isFetchingPendingPayments
  const refreshDisabled = refreshing || refreshCooldown
  const showRefreshAnimation = refreshing || refreshAnimating

  async function refreshOrders() {
    if (refreshDisabled) return
    setRefreshAnimating(true)
    window.setTimeout(() => setRefreshAnimating(false), 800)
    try {
      await reconcilePendingPayments()
    } finally {
      await Promise.all([refetchOrders(), refetchPendingPayments()])
    }
    setRefreshCooldown(true)
    window.setTimeout(() => setRefreshCooldown(false), 10000)
  }

  const activeOrders = orders.filter((order) =>
    isActiveOrderStatus(order.status),
  )
  const finishedOrders = orders.filter(
    (order) => !isActiveOrderStatus(order.status),
  )

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Pedidos</h1>
      </div>

      {error && (
        <p className="mb-4 text-sm text-destructive">
          No se pudieron cargar tus pedidos.
        </p>
      )}

      <Tabs defaultValue="active">
        <div className="flex w-full items-center justify-between">
          <TabsList>
            <TabsTrigger value="active">Pedidos activos</TabsTrigger>
            <TabsTrigger value="finished">Historial</TabsTrigger>
          </TabsList>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 rounded-full bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Actualizar pedidos"
            aria-label="Actualizar pedidos"
            aria-busy={showRefreshAnimation}
            disabled={refreshDisabled}
            onClick={refreshOrders}
          >
            <RefreshCw
              className={
                showRefreshAnimation ? "size-4 animate-spin" : "size-4"
              }
            />
          </Button>
        </div>

        <TabsContent value="active" className="mt-4 flex flex-col gap-4">
          {pendingPaymentsLoading || isLoading ? (
            <LoadingState />
          ) : pendingPayments.length === 0 && activeOrders.length === 0 ? (
            <EmptyState message="No tienes pedidos activos." />
          ) : (
            <>
              {pendingPayments.length > 0 && (
                <div className="grid gap-3">
                  {pendingPayments.map((payment) => (
                    <PendingPaymentCard
                      key={payment.reference}
                      payment={payment}
                    />
                  ))}
                </div>
              )}
              {activeOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </>
          )}
        </TabsContent>

        <TabsContent value="finished" className="mt-4 flex flex-col gap-4">
          {isLoading ? (
            <LoadingState />
          ) : finishedOrders.length === 0 ? (
            <EmptyState message="No tienes pedidos finalizados." />
          ) : (
            finishedOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function PendingPaymentCard({ payment }: { payment: PendingPayment }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <span className="font-medium">Confirmando pago</span>
            <span className="text-sm text-muted-foreground">
              Referencia {payment.reference}
            </span>
          </div>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
            Pendiente
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="text-sm text-muted-foreground">
          {payment.productNames.slice(0, 2).join(", ")}
          {payment.productNames.length > 2
            ? ` y ${payment.productNames.length - 2} más`
            : ""}
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-medium tabular-nums">
            {formatCop(payment.total)}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function OrderCard({ order }: { order: OrderSummary }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <span className="font-medium">{order.orderNumber}</span>
            <span className="text-sm text-muted-foreground">
              {format(new Date(order.createdAt), "d 'de' MMMM 'de' yyyy", {
                locale: es,
              })}
            </span>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {order.itemCount} {order.itemCount === 1 ? "producto" : "productos"}
          </span>
          <span className="font-medium tabular-nums">
            {formatCop(order.total)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {order.deliveryMethod === "DELIVERY" ? (
            <MapPin className="size-3.5" />
          ) : (
            <Store className="size-3.5" />
          )}
          {DELIVERY_METHOD_LABELS[order.deliveryMethod]}
        </div>
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link to="/myaccount/orders/$id" params={{ id: order.id }}>
            Ver detalle
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function LoadingState() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1].map((index) => (
        <div
          key={index}
          className="h-36 w-full animate-pulse rounded-xl bg-muted"
        />
      ))}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-4xl bg-muted/40 py-12 text-center">
      <PackageOpen className="size-8 text-muted-foreground" aria-hidden />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
