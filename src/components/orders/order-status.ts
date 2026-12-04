import type { DeliveryMethod, OrderStatus } from "#/services/orders"

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PAID: "Pagado",
  PREPARING: "En preparación",
  SHIPPING: "En camino",
  READY_FOR_PICKUP: "Listo para recoger",
  DELIVERED: "Entregado",
  INVOICED: "Facturado",
}

export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  PAID: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  PREPARING: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  SHIPPING: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  READY_FOR_PICKUP: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
  DELIVERED: "bg-muted text-muted-foreground",
  INVOICED: "bg-primary/10 text-primary",
}

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  DELIVERY: "Domicilio",
  PICKUP: "Recoger en tienda",
}

export function isActiveOrderStatus(status: OrderStatus): boolean {
  return status !== "DELIVERED" && status !== "INVOICED"
}
