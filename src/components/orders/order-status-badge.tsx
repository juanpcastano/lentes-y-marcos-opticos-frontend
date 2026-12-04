import type { OrderStatus } from "#/services/orders"
import {
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
} from "#/components/orders/order-status"

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_CLASSES[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}
