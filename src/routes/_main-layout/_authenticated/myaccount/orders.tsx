import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_main-layout/_authenticated/myaccount/orders",
)({
  component: OrdersLayout,
})

function OrdersLayout() {
  return <Outlet />
}
