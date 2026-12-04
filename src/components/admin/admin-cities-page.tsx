import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Pencil, Plus, Trash2 } from "lucide-react"
import {
  createAdminCitiesQueryOptions,
  ADMIN_CITIES_QUERY_KEY,
  CITIES_QUERY_KEY,
} from "#/query-options/cities"
import {
  createAdminCity,
  deleteAdminCity,
  updateAdminCity,
} from "#/services/cities"
import type { City, CityInput } from "#/services/cities"
import { adminErrorMessage } from "#/services/admin"
import { PermanentDeleteDialog } from "#/components/permanent-delete-dialog"
import { Button } from "#/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card"
import { Checkbox } from "#/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field"
import { Input } from "#/components/ui/input"
import { Switch } from "#/components/ui/switch"
import { toast } from "#/hooks/use-toast"

export function AdminCitiesPage() {
  const queryClient = useQueryClient()
  const {
    data: cities = [],
    isPending,
    error,
  } = useQuery(createAdminCitiesQueryOptions())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<City | null>(null)
  const [name, setName] = useState("")
  const [department, setDepartment] = useState("Valle del Cauca")
  const [active, setActive] = useState(true)
  const [deleting, setDeleting] = useState<City | null>(null)

  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_CITIES_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: CITIES_QUERY_KEY }),
    ])
  }

  function resetForm() {
    setEditing(null)
    setName("")
    setDepartment("Valle del Cauca")
    setActive(true)
    setFormOpen(false)
  }

  function startCreate() {
    resetForm()
    setFormOpen(true)
  }

  function startEdit(city: City) {
    setEditing(city)
    setName(city.name)
    setDepartment(city.department)
    setActive(city.active)
    setFormOpen(true)
  }

  const save = useMutation({
    mutationFn: () => {
      const input: CityInput = {
        name,
        department,
        active,
      }
      return editing
        ? updateAdminCity(editing.id, input)
        : createAdminCity(input)
    },
    onSuccess: async () => {
      toast({
        variant: "success",
        title: editing ? "Ciudad actualizada" : "Ciudad creada",
        description: editing
          ? "Los cambios se guardaron correctamente."
          : "La ciudad ya está disponible para las direcciones.",
      })
      await refresh()
      resetForm()
    },
    onError: (saveError) => {
      toast({
        variant: "destructive",
        title: editing
          ? "No se pudo actualizar la ciudad"
          : "No se pudo crear la ciudad",
        description: adminErrorMessage(saveError),
      })
    },
  })

  const toggleActive = useMutation({
    mutationFn: (city: City) =>
      updateAdminCity(city.id, {
        name: city.name,
        department: city.department,
        active: !city.active,
      }),
    onSuccess: refresh,
    onError: (toggleError) => {
      toast({
        variant: "destructive",
        title: "No se pudo cambiar el estado",
        description: adminErrorMessage(toggleError),
      })
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteAdminCity(id),
    onSuccess: async () => {
      setDeleting(null)
      await refresh()
      toast({ variant: "success", title: "Ciudad eliminada" })
    },
    onError: (removeError) => {
      toast({
        variant: "destructive",
        title: "No se pudo eliminar la ciudad",
        description: adminErrorMessage(removeError),
      })
    },
  })

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm font-medium text-primary">Operación</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Ciudades</h1>
        <p className="mt-2 text-muted-foreground">
          Define las ciudades disponibles para las direcciones de entrega. Cali
          es la ciudad predeterminada. Si desactivas otra, deja de aparecer para
          direcciones nuevas; los pedidos ya hechos no cambian.
        </p>
      </header>

      <Card className="gap-0">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Ciudades de entrega</CardTitle>
          <Button type="button" onClick={startCreate}>
            <Plus />
            Añadir
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isPending && (
            <p className="p-6 text-sm text-muted-foreground">Cargando...</p>
          )}
          {!isPending && cities.length === 0 && (
            <p className="p-6 text-sm text-muted-foreground">
              Todavía no hay ciudades configuradas.
            </p>
          )}
          <div className="divide-y">
            {cities.map((city) => (
              <div
                key={city.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{city.name}</p>
                    {city.isDefault && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        Predeterminada
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {city.department}
                  </p>
                  {!city.active && (
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      No disponible para nuevas direcciones.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={city.active}
                      onCheckedChange={() => toggleActive.mutate(city)}
                      disabled={
                        toggleActive.isPending || Boolean(city.isDefault)
                      }
                      aria-label={`${city.active ? "Desactivar" : "Activar"} ${city.name}`}
                      title={
                        city.isDefault
                          ? "La ciudad predeterminada no se puede desactivar"
                          : undefined
                      }
                    />
                    <span className="w-16 text-sm text-muted-foreground">
                      {city.active ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Editar ${city.name}`}
                    onClick={() => startEdit(city)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Eliminar ${city.name}`}
                    disabled={Boolean(city.isDefault)}
                    title={
                      city.isDefault
                        ? "La ciudad predeterminada no se puede eliminar"
                        : undefined
                    }
                    onClick={() => setDeleting(city)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="mt-4 text-sm text-destructive">
          {adminErrorMessage(error)}
        </p>
      )}

      <Dialog
        open={formOpen}
        onOpenChange={(open) => (open ? setFormOpen(true) : resetForm())}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar ciudad" : "Añadir ciudad"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Actualiza los datos de la ciudad."
                : "Agrega una ciudad a la lista de entrega."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              save.mutate()
            }}
          >
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="city-name">Nombre</FieldLabel>
                <Input
                  id="city-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="city-department">Departamento</FieldLabel>
                <Input
                  id="city-department"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                />
              </Field>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="city-active"
                  checked={active}
                  onCheckedChange={(checked) => setActive(checked === true)}
                  disabled={Boolean(editing?.isDefault)}
                />
                <FieldLabel htmlFor="city-active" className="cursor-pointer">
                  Disponible para nuevas direcciones
                </FieldLabel>
              </div>
              {editing?.isDefault && (
                <p className="text-xs text-muted-foreground">
                  La ciudad predeterminada no se puede desactivar ni eliminar.
                </p>
              )}
              <Button
                className="w-full"
                type="submit"
                disabled={save.isPending}
              >
                <Plus />
                {save.isPending
                  ? "Guardando..."
                  : editing
                    ? "Guardar cambios"
                    : "Añadir"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <PermanentDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        isPending={remove.isPending}
        confirmDisabled={!deleting}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title={`¿Eliminar la ciudad “${deleting?.name}”?`}
        description="Se borrarán todas las direcciones relacionadas a esta ciudad. Esta acción no se puede deshacer."
      />
    </div>
  )
}
