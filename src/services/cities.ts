import { api } from "#/lib/api"

export interface City {
  id: string
  name: string
  department: string
  active: boolean
  isDefault: boolean
}

export interface CityInput {
  name: string
  department?: string
  active?: boolean
}

export function fetchCities(): Promise<City[]> {
  return api.get<City[]>("/cities")
}

export function listAdminCities(): Promise<City[]> {
  return api.get<City[]>("/admin/cities")
}

export function createAdminCity(input: CityInput): Promise<City> {
  return api.post<City>("/admin/cities", input)
}

export function updateAdminCity(id: string, input: CityInput): Promise<City> {
  return api.put<City>(`/admin/cities/${id}`, input)
}

export function deleteAdminCity(id: string): Promise<void> {
  return api.delete<void>(`/admin/cities/${id}`)
}
