import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { AdminOrdersTable } from "#/components/admin/admin-orders-table"
import { useDebouncedValue } from "#/hooks/use-debounced-value"
import { createAdminOrdersQueryOptions } from "#/query-options/admin"
import type { OrderStatus } from "#/services/orders"

export const Route = createFileRoute("/admin/orders/")({
  component: AdminOrdersPage,
})

function AdminOrdersPage() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 400)
  const [status, setStatus] = useState<"ALL" | OrderStatus>("ALL")
  const [sort, setSort] = useState<string | undefined>()
  const [page, setPage] = useState(0)

  const { data, isPending, isPlaceholderData, error } = useQuery(
    createAdminOrdersQueryOptions({
      status: status === "ALL" ? undefined : status,
      search: debouncedSearch,
      sort,
      page,
      size: 20,
    }),
  )

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm font-medium text-primary">Operación</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Pedidos</h1>
        <p className="mt-2 text-muted-foreground">
          {data?.totalElements ?? 0} pedidos registrados. Consulta su estado y
          detalle de entrega.
        </p>
      </header>

      {error && (
        <p className="mb-4 text-sm text-destructive">
          No se pudieron cargar los pedidos.
        </p>
      )}

      <AdminOrdersTable
        data={data}
        isPending={isPending}
        isPlaceholderData={isPlaceholderData}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(0)
        }}
        status={status}
        onStatusChange={(value) => {
          setStatus(value)
          setPage(0)
        }}
        sort={sort}
        onSortChange={(value) => {
          setSort(value)
          setPage(0)
        }}
        page={page}
        onPageChange={(nextPage) =>
          setPage(Math.max(0, Math.min(nextPage, (data?.totalPages ?? 1) - 1)))
        }
      />
    </div>
  )
}
