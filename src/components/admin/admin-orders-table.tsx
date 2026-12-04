import { useMemo } from "react"
import { Link } from "@tanstack/react-router"
import * as TanStackTable from "@tanstack/react-table"
import { useLegacyTable } from "@tanstack/react-table/legacy"
import type { LegacyColumnDef } from "@tanstack/react-table/legacy"
import { Check, ChevronDown, Eye, Search } from "lucide-react"
import {
  alphabeticalSortOptions,
  dateSortOptions,
  directionSortOptions,
  numericSortOptions,
} from "#/components/admin/sort-options"
import type { SortOption } from "#/components/admin/sort-options"
import { OrderStatusBadge } from "#/components/orders/order-status-badge"
import { DELIVERY_METHOD_LABELS } from "#/components/orders/order-status"
import { Button } from "#/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu"
import { Input } from "#/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "#/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { formatCop } from "#/services/orders"
import type { OrderStatus } from "#/services/orders"
import type { AdminOrderSummary, PageResponse } from "#/services/admin"

const STATUS_OPTIONS: { value: "ALL" | OrderStatus; label: string }[] = [
  { value: "ALL", label: "Todos los estados" },
  { value: "PAID", label: "Pagado" },
  { value: "PREPARING", label: "En preparación" },
  { value: "SHIPPING", label: "En camino" },
  { value: "READY_FOR_PICKUP", label: "Listo para recoger" },
  { value: "DELIVERED", label: "Entregado" },
  { value: "INVOICED", label: "Facturado" },
]

const SORT_OPTIONS: Record<string, SortOption[]> = {
  orderNumber: dateSortOptions("orderNumber"),
  customerPhone: numericSortOptions("customerPhone"),
  status: directionSortOptions("status"),
  deliveryMethod: alphabeticalSortOptions("deliveryMethod"),
  itemCount: numericSortOptions("itemCount"),
  total: numericSortOptions("total"),
}

function ColumnHeader({
  columnId,
  title,
  sort,
  onSortChange,
}: {
  columnId: string
  title: string
  sort: string | undefined
  onSortChange: (sort: string | undefined) => void
}) {
  const options = SORT_OPTIONS[columnId]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="-ml-3" size="sm" variant="ghost">
          {title}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() =>
              onSortChange(sort === option.value ? undefined : option.value)
            }
          >
            {option.label}
            {sort === option.value ? <Check className="ml-auto" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function getPageItems(
  page: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index)
  }
  const items: (number | "ellipsis")[] = [0]
  const start = Math.max(1, page - 1)
  const end = Math.min(totalPages - 2, page + 1)
  if (start > 1) items.push("ellipsis")
  for (let index = start; index <= end; index += 1) items.push(index)
  if (end < totalPages - 2) items.push("ellipsis")
  items.push(totalPages - 1)
  return items
}

export function AdminOrdersTable({
  data,
  isPending,
  isPlaceholderData,
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  page,
  onPageChange,
}: {
  data: PageResponse<AdminOrderSummary> | undefined
  isPending: boolean
  isPlaceholderData?: boolean
  search: string
  onSearchChange: (value: string) => void
  status: "ALL" | OrderStatus
  onStatusChange: (value: "ALL" | OrderStatus) => void
  sort: string | undefined
  onSortChange: (sort: string | undefined) => void
  page: number
  onPageChange: (page: number) => void
}) {
  const orders = data?.content ?? []

  const columns = useMemo<LegacyColumnDef<AdminOrderSummary>[]>(
    () => [
      {
        accessorKey: "orderNumber",
        header: () => (
          <ColumnHeader
            columnId="orderNumber"
            title="Pedido"
            sort={sort}
            onSortChange={onSortChange}
          />
        ),
        cell: ({ row }) => (
          <div className="grid gap-0.5">
            <Link
              to="/admin/orders/$id"
              params={{ id: row.original.id }}
              className="font-medium hover:text-primary"
            >
              {row.original.orderNumber}
            </Link>
            <span className="text-xs text-muted-foreground">
              {new Date(row.original.createdAt).toLocaleDateString("es-CO", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "customerPhone",
        header: () => (
          <ColumnHeader
            columnId="customerPhone"
            title="Cliente"
            sort={sort}
            onSortChange={onSortChange}
          />
        ),
        cell: ({ row }) => row.original.customerPhone,
      },
      {
        accessorKey: "status",
        header: () => (
          <ColumnHeader
            columnId="status"
            title="Estado"
            sort={sort}
            onSortChange={onSortChange}
          />
        ),
        cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "deliveryMethod",
        header: () => (
          <ColumnHeader
            columnId="deliveryMethod"
            title="Entrega"
            sort={sort}
            onSortChange={onSortChange}
          />
        ),
        cell: ({ row }) => DELIVERY_METHOD_LABELS[row.original.deliveryMethod],
      },
      {
        accessorKey: "itemCount",
        header: () => (
          <ColumnHeader
            columnId="itemCount"
            title="Productos"
            sort={sort}
            onSortChange={onSortChange}
          />
        ),
        cell: ({ row }) =>
          `${row.original.itemCount} ${row.original.itemCount === 1 ? "producto" : "productos"}`,
      },
      {
        accessorKey: "total",
        header: () => (
          <div className="flex justify-end">
            <ColumnHeader
              columnId="total"
              title="Total"
              sort={sort}
              onSortChange={onSortChange}
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right font-medium tabular-nums">
            {formatCop(row.original.total)}
          </div>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button asChild variant="ghost" size="icon-sm">
            <Link
              to="/admin/orders/$id"
              params={{ id: row.original.id }}
              aria-label={`Ver pedido ${row.original.orderNumber}`}
            >
              <Eye />
            </Link>
          </Button>
        ),
      },
    ],
    [onSortChange, sort],
  )

  const table = useLegacyTable({
    data: orders,
    columns,
  })

  const totalElements = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0
  const pageSize = data?.size ?? 20
  const firstVisible = totalElements === 0 ? 0 : page * pageSize + 1
  const lastVisible = page * pageSize + orders.length

  return (
    <div className="mt-6 rounded-4xl bg-card p-4 shadow-md ring-1 ring-foreground/5">
      <div className="flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por número de pedido..."
            className="pl-9"
            aria-label="Buscar pedidos"
          />
        </div>
        <Select
          value={status}
          onValueChange={(value) =>
            onStatusChange(value as "ALL" | OrderStatus)
          }
        >
          <SelectTrigger
            className="w-full sm:w-52"
            aria-label="Filtrar por estado"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div
        className="mt-3 overflow-hidden rounded-2xl border transition-opacity data-[placeholder=true]:opacity-60"
        data-placeholder={isPlaceholderData || undefined}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : TanStackTable.flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isPending ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Cargando pedidos...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {TanStackTable.flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No hay pedidos que coincidan con el filtro.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {totalElements === 0
            ? "0 pedidos"
            : `Mostrando ${firstVisible}–${Math.min(lastVisible, totalElements)} de ${totalElements} pedidos`}
        </p>
        {totalPages > 1 && (
          <Pagination className="mx-0 w-full justify-center sm:w-auto sm:justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  href="#"
                  onClick={(event) => {
                    event.preventDefault()
                    onPageChange(page - 1)
                  }}
                  aria-disabled={page === 0}
                  className={
                    page === 0 ? "pointer-events-none opacity-50" : undefined
                  }
                />
              </PaginationItem>
              {getPageItems(page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      href="#"
                      isActive={item === page}
                      aria-label={`Ir a la página ${item + 1}`}
                      onClick={(event) => {
                        event.preventDefault()
                        onPageChange(item)
                      }}
                    >
                      {item + 1}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}
              <PaginationItem>
                <PaginationNext
                  text="Siguiente"
                  href="#"
                  onClick={(event) => {
                    event.preventDefault()
                    onPageChange(page + 1)
                  }}
                  aria-disabled={page >= totalPages - 1}
                  className={
                    page >= totalPages - 1
                      ? "pointer-events-none opacity-50"
                      : undefined
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  )
}
