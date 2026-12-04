import { api } from "#/lib/api"

export interface Address {
  id: string
  label: string
  street: string
  details: string
  isDefault: boolean
  cityId: string
  cityName: string
  cityDepartment: string
  cityActive: boolean
}

export interface AddressInput {
  label: string
  street: string
  details: string
  cityId: string
  isDefault?: boolean
}

export async function fetchAddresses(): Promise<Address[]> {
  return api.get<Address[]>("/addresses")
}

export async function addAddress(input: AddressInput): Promise<Address> {
  return api.post<Address>("/addresses", input)
}

export async function updateAddress(
  id: string,
  input: AddressInput,
): Promise<Address> {
  return api.put<Address>(`/addresses/${id}`, input)
}

export async function deleteAddress(id: string): Promise<void> {
  return api.delete<void>(`/addresses/${id}`)
}

export async function setDefaultAddress(id: string): Promise<Address> {
  return api.patch<Address>(`/addresses/${id}/default`)
}
