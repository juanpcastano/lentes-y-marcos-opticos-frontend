export type SortOption = { label: string; value: string }

export function alphabeticalSortOptions(prefix: string): SortOption[] {
  return [
    { label: "De la A a la Z", value: `${prefix},asc` },
    { label: "De la Z a la A", value: `${prefix},desc` },
  ]
}

export function numericSortOptions(prefix: string): SortOption[] {
  return [
    { label: "Menor a mayor", value: `${prefix},asc` },
    { label: "Mayor a menor", value: `${prefix},desc` },
  ]
}

export function directionSortOptions(prefix: string): SortOption[] {
  return [
    { label: "Ascendente", value: `${prefix},asc` },
    { label: "Descendente", value: `${prefix},desc` },
  ]
}

export function dateSortOptions(prefix: string): SortOption[] {
  return [
    { label: "Más antiguos", value: `${prefix},asc` },
    { label: "Más recientes", value: `${prefix},desc` },
  ]
}
