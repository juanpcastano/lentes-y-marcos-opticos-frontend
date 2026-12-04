import { queryOptions } from "@tanstack/react-query"
import { fetchCities, listAdminCities } from "#/services/cities"

export const CITIES_QUERY_KEY = ["cities"] as const
export const ADMIN_CITIES_QUERY_KEY = ["admin", "cities"] as const

export function createCitiesQueryOptions() {
  return queryOptions({
    queryKey: CITIES_QUERY_KEY,
    queryFn: fetchCities,
  })
}

export function createAdminCitiesQueryOptions() {
  return queryOptions({
    queryKey: ADMIN_CITIES_QUERY_KEY,
    queryFn: listAdminCities,
  })
}
