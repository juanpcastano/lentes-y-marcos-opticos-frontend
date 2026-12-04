import { keepPreviousData, queryOptions } from "@tanstack/react-query"
import {
  getAdminOrder,
  getAdminProduct,
  fetchAdminProductFacets,
  listAdminBrands,
  listAdminCategories,
  listAdminHeroSlides,
  listAdminOrders,
  getSoftixSyncRun,
  listAdminProducts,
  listSoftixSyncRuns,
} from "#/services/admin"
import type { ProductStatus } from "#/services/admin"
import type { OrderStatus } from "#/services/orders"

export const ADMIN_PRODUCTS_QUERY_KEY = ["admin", "products"] as const
export const ADMIN_CATEGORIES_QUERY_KEY = ["admin", "categories"] as const
export const ADMIN_BRANDS_QUERY_KEY = ["admin", "brands"] as const
export const ADMIN_HERO_SLIDES_QUERY_KEY = ["admin", "hero-slides"] as const
export const ADMIN_ORDERS_QUERY_KEY = ["admin", "orders"] as const
export const ADMIN_SYNC_RUNS_QUERY_KEY = [
  "admin",
  "integration",
  "runs",
] as const

export function createAdminProductsQueryOptions(params?: {
  q?: string
  brands?: string[]
  categories?: string[]
  materials?: string[]
  shapes?: string[]
  colors?: string[]
  statuses?: ProductStatus[]
  priceMin?: number
  priceMax?: number
  page?: number
  sort?: string
}) {
  return queryOptions({
    queryKey: [...ADMIN_PRODUCTS_QUERY_KEY, params],
    queryFn: () => listAdminProducts(params),
    placeholderData: keepPreviousData,
  })
}

export function createAdminProductQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...ADMIN_PRODUCTS_QUERY_KEY, id],
    queryFn: () => getAdminProduct(id),
  })
}

export function createAdminProductFacetsQueryOptions() {
  return queryOptions({
    queryKey: ["products", "facets"],
    queryFn: fetchAdminProductFacets,
  })
}

export function createAdminCategoriesQueryOptions() {
  return queryOptions({
    queryKey: ADMIN_CATEGORIES_QUERY_KEY,
    queryFn: listAdminCategories,
  })
}

export function createAdminBrandsQueryOptions() {
  return queryOptions({
    queryKey: ADMIN_BRANDS_QUERY_KEY,
    queryFn: listAdminBrands,
  })
}

export function createAdminHeroSlidesQueryOptions() {
  return queryOptions({
    queryKey: ADMIN_HERO_SLIDES_QUERY_KEY,
    queryFn: listAdminHeroSlides,
  })
}

export function createAdminOrdersQueryOptions(params?: {
  status?: OrderStatus
  search?: string
  sort?: string
  page?: number
  size?: number
}) {
  return queryOptions({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, params],
    queryFn: () => listAdminOrders(params),
    placeholderData: keepPreviousData,
  })
}

export function createAdminOrderQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, id],
    queryFn: () => getAdminOrder(id),
  })
}

export function createAdminSyncRunsQueryOptions(page: number) {
  return queryOptions({
    queryKey: [...ADMIN_SYNC_RUNS_QUERY_KEY, page],
    queryFn: () => listSoftixSyncRuns(page),
    placeholderData: keepPreviousData,
  })
}

export function createAdminSyncRunQueryOptions(id: string) {
  return queryOptions({
    queryKey: [...ADMIN_SYNC_RUNS_QUERY_KEY, id],
    queryFn: () => getSoftixSyncRun(id),
  })
}
