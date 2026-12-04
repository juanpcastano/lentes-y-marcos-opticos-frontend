import { useCallback, useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { z } from "zod"
import { Button } from "#/components/ui/button"
import { DialogSelect } from "#/components/dialog-select"
import { Checkbox } from "#/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field"
import { Input } from "#/components/ui/input"
import { useAddAddress, useUpdateAddress } from "#/query-options/addresses"
import { createCitiesQueryOptions } from "#/query-options/cities"
import { toast } from "#/hooks/use-toast"
import type { Address } from "#/services/addresses"

const addressSchema = z.object({
  label: z.string().min(1, "El nombre es obligatorio"),
  street: z.string().min(1, "La dirección es obligatoria"),
  details: z.string(),
  cityId: z.string().min(1, "Selecciona una ciudad"),
  isDefault: z.boolean(),
})

type AddressFormValues = z.infer<typeof addressSchema>

const emptyValues: AddressFormValues = {
  label: "",
  street: "",
  details: "",
  cityId: "",
  isDefault: false,
}

function toValues(address: Address): AddressFormValues {
  return {
    label: address.label,
    street: address.street,
    details: address.details,
    cityId: address.cityId,
    isDefault: address.isDefault,
  }
}

export function AddressFormDialog({
  open,
  onOpenChange,
  address,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  address?: Address
  onSaved?: (address: Address) => void
}) {
  const isEdit = !!address
  const [values, setValues] = useState<AddressFormValues>(emptyValues)
  const [errors, setErrors] = useState<
    Partial<Record<keyof AddressFormValues, string>>
  >({})
  const citySelectOpenRef = useRef(false)
  const handleCitySelectOpenChange = useCallback((open: boolean) => {
    citySelectOpenRef.current = open
  }, [])
  const { data: cities = [] } = useQuery(createCitiesQueryOptions())

  const addMutation = useAddAddress()
  const updateMutation = useUpdateAddress()
  const pending = addMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (open) {
      const base = address ? toValues(address) : emptyValues
      if (address && !address.cityActive) {
        base.cityId = ""
      }
      setValues(base)
      setErrors({})
    }
  }, [open, address])

  useEffect(() => {
    if (!open || address) return
    const defaultCity = cities.find((city) => city.isDefault)
    if (!defaultCity) return
    setValues((current) =>
      current.cityId ? current : { ...current, cityId: defaultCity.id },
    )
  }, [open, address, cities])

  const update = <TKey extends keyof AddressFormValues>(
    key: TKey,
    value: AddressFormValues[TKey],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const result = addressSchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof AddressFormValues, string>> = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof AddressFormValues
        if (!fieldErrors[key]) fieldErrors[key] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    if (address) {
      updateMutation.mutate(
        { id: address.id, input: result.data },
        {
          onSuccess: (saved) => {
            toast({ variant: "success", title: "Dirección actualizada" })
            onSaved?.(saved)
            onOpenChange(false)
          },
          onError: () => {
            toast({
              variant: "destructive",
              title: "No se pudo actualizar la dirección.",
            })
          },
        },
      )
    } else {
      addMutation.mutate(
        { ...result.data },
        {
          onSuccess: (saved) => {
            toast({ variant: "success", title: "Dirección agregada" })
            onSaved?.(saved)
            onOpenChange(false)
          },
          onError: () => {
            toast({
              variant: "destructive",
              title: "No se pudo agregar la dirección.",
            })
          },
        },
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] space-y-6 overflow-y-auto"
        onInteractOutside={(event) => {
          // Si el dropdown de ciudad está abierto, el primer clic fuera solo
          // lo cierra a él; el formulario permanece abierto.
          if (citySelectOpenRef.current) event.preventDefault()
        }}
        onEscapeKeyDown={(event) => {
          if (citySelectOpenRef.current) event.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Editar dirección" : "Nueva dirección"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Actualiza los datos de tu dirección."
              : "Completa los datos de tu nueva dirección."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="address-label">Nombre</FieldLabel>
              <Input
                id="address-label"
                placeholder="Casa, Oficina..."
                value={values.label}
                onChange={(e) => update("label", e.target.value)}
              />
              {errors.label && <FieldError>{errors.label}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="address-street">Dirección</FieldLabel>
              <Input
                id="address-street"
                placeholder="Calle 5 # 12-34"
                value={values.street}
                onChange={(e) => update("street", e.target.value)}
              />
              {errors.street && <FieldError>{errors.street}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="address-city">Ciudad</FieldLabel>
              <DialogSelect
                id="address-city"
                aria-label="Ciudad"
                value={values.cityId}
                options={cities.map((city) => ({
                  value: city.id,
                  label: city.name,
                }))}
                onOpenChange={handleCitySelectOpenChange}
                onChange={(value) => update("cityId", value)}
                placeholder="Selecciona una ciudad"
                emptyMessage="No hay ciudades disponibles."
              />
              {errors.cityId && <FieldError>{errors.cityId}</FieldError>}
              {address && !address.cityActive && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  La ciudad actual ya no está disponible. Elige una ciudad
                  activa para guardar.
                </p>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="address-details">
                Detalles (opcional)
              </FieldLabel>
              <Input
                id="address-details"
                placeholder="Apto, piso, torre..."
                value={values.details}
                onChange={(e) => update("details", e.target.value)}
              />
            </Field>
            <Field orientation="horizontal">
              <Checkbox
                id="address-default"
                checked={values.isDefault}
                onCheckedChange={(checked) =>
                  update("isDefault", checked === true)
                }
              />
              <FieldLabel htmlFor="address-default">
                Dirección por defecto
              </FieldLabel>
            </Field>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
