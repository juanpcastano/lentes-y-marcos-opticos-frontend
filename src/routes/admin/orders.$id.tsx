import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ArrowLeft, MapPin, Store } from "lucide-react"
import { createAdminOrderQueryOptions } from "#/query-options/admin"
import { formatCop } from "#/services/orders"
import { OrderStatusBadge } from "#/components/orders/order-status-badge"
import { DELIVERY_METHOD_LABELS } from "#/components/orders/order-status"
import { Button } from "#/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card"
import { Separator } from "#/components/ui/separator"
import { Image } from "#/components/ui/image"

export const Route = createFileRoute("/admin/orders/$id")({
  component: AdminOrderDetailPage,
})

function AdminOrderDetailPage() {
  const { id } = Route.useParams()
  const {
    data: order,
    isLoading,
    error,
  } = useQuery(createAdminOrderQueryOptions(id))

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-80 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-4xl">
        <Button asChild variant="ghost" className="mb-4 -ml-2">
          <Link to="/admin/orders">
            <ArrowLeft className="size-4" />
            Volver a pedidos
          </Link>
        </Button>
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No encontramos este pedido.
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Button asChild variant="ghost" className="mb-4 -ml-2">
        <Link to="/admin/orders">
          <ArrowLeft className="size-4" />
          Volver a pedidos
        </Link>
      </Button>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Pedido</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {format(new Date(order.createdAt), "d 'de' MMMM 'de' yyyy, HH:mm", {
              locale: es,
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Productos</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      className="size-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="size-16 rounded-lg bg-muted" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">
                      SKU {item.sku}
                      {item.color ? ` · ${item.color}` : ""}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × {formatCop(item.unitPrice)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {formatCop(item.lineTotal)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pago</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">
                  {formatCop(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Envío</span>
                <span className="tabular-nums">
                  {formatCop(order.shippingCost)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-base">
                <span className="font-medium">Total</span>
                <span className="font-semibold tabular-nums">
                  {formatCop(order.total)}
                </span>
              </div>
              {order.paidAt && (
                <p className="pt-2 text-xs text-muted-foreground">
                  Pagado el{" "}
                  {format(new Date(order.paidAt), "d 'de' MMMM 'de' yyyy", {
                    locale: es,
                  })}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cliente</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Teléfono</span>
              <span className="font-medium">{order.customerPhone}</span>
              {order.recipientName && (
                <>
                  <span className="mt-2 text-muted-foreground">Recibe</span>
                  <span>{order.recipientName}</span>
                </>
              )}
              {order.contactPhone &&
                order.contactPhone !== order.customerPhone && (
                  <>
                    <span className="mt-2 text-muted-foreground">
                      Teléfono de contacto
                    </span>
                    <span>{order.contactPhone}</span>
                  </>
                )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Entrega</CardTitle>
            </CardHeader>
            <CardContent className="flex items-start gap-3 text-sm">
              {order.deliveryMethod === "DELIVERY" ? (
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              ) : (
                <Store className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              )}
              <div className="grid gap-0.5">
                <span className="font-medium">
                  {DELIVERY_METHOD_LABELS[order.deliveryMethod]}
                </span>
                {order.deliveryMethod === "DELIVERY" && order.address ? (
                  <>
                    <span className="text-muted-foreground">
                      {order.address.label}
                    </span>
                    <span className="text-muted-foreground">
                      {order.address.street}
                      {order.address.details
                        ? `, ${order.address.details}`
                        : ""}
                    </span>
                    <span className="text-muted-foreground">
                      {order.address.city}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    Recogida en la óptica.
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
