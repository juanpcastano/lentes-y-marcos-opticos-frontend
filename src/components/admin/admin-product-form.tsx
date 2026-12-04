import { useState } from "react"
import { Link, useNavigate } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ArrowLeft, Eye, Loader2, Trash2, Upload } from "lucide-react"
import { Button } from "#/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "#/components/ui/tooltip"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { Input } from "#/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select"
import { Textarea } from "#/components/ui/textarea"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field"
import { toast } from "#/hooks/use-toast"
import { PermanentDeleteDialog } from "#/components/permanent-delete-dialog"
import { ADMIN_PRODUCTS_QUERY_KEY } from "#/query-options/admin"
import { formatCop, productTitle } from "#/components/catalog/types"
import { ProductReviewCard } from "#/components/admin/product-review-card"
import {
  adminErrorMessage,
  deleteAdminProduct,
  setProductPrimaryImage,
  updateAdminProduct,
  uploadProductImage,
} from "#/services/admin"
import type { AdminProduct, ProductStatus } from "#/services/admin"

function InfoRow({
  label,
  value,
}: {
  label: string
  value: string | number | null
}) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd>{value ?? "—"}</dd>
    </div>
  )
}

export function AdminProductForm({ product }: { product: AdminProduct }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<ProductStatus>(product.status)
  const [material, setMaterial] = useState(product.material ?? "")
  const [shape, setShape] = useState(product.shape ?? "")
  const [description, setDescription] = useState(product.description ?? "")
  const [uploading, setUploading] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const navigate = useNavigate()

  const remove = useMutation({
    mutationFn: () => deleteAdminProduct(product.id),
    onSuccess: async () => {
      queryClient.removeQueries({
        queryKey: [...ADMIN_PRODUCTS_QUERY_KEY, product.id],
      })
      await queryClient.invalidateQueries({
        queryKey: ADMIN_PRODUCTS_QUERY_KEY,
      })
      toast({ title: "Producto eliminado" })
      await navigate({ to: "/admin/products" })
    },
    onError: (error) =>
      toast({ variant: "destructive", title: adminErrorMessage(error) }),
  })

  const save = useMutation({
    mutationFn: () =>
      updateAdminProduct(product.id, {
        status,
        material,
        shape,
        description,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ADMIN_PRODUCTS_QUERY_KEY,
      })
      toast({ title: "Producto actualizado" })
    },
    onError: (error) =>
      toast({
        variant: "destructive",
        title: adminErrorMessage(error),
      }),
  })

  async function handleImage(file: File) {
    setUploading(true)
    try {
      await uploadProductImage(product.id, file, product.images.length === 0)
      await queryClient.invalidateQueries({
        queryKey: ADMIN_PRODUCTS_QUERY_KEY,
      })
      toast({ title: "Imagen añadida" })
    } catch (error) {
      toast({ variant: "destructive", title: adminErrorMessage(error) })
    } finally {
      setUploading(false)
    }
  }

  async function markPrimary(imageId: string) {
    try {
      await setProductPrimaryImage(product.id, imageId)
      await queryClient.invalidateQueries({
        queryKey: ADMIN_PRODUCTS_QUERY_KEY,
      })
      toast({ title: "Imagen principal actualizada" })
    } catch (error) {
      toast({ variant: "destructive", title: adminErrorMessage(error) })
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link to="/admin/products">
          <ArrowLeft className="size-4" />
          Volver a productos
        </Link>
      </Button>

      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Catálogo</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {productTitle(product)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <span className="font-mono text-xs">{product.sku}</span>
            <span>·</span>
            <span>
              {product.categories.length > 0
                ? product.categories.join(" · ")
                : "Sin categoría"}
            </span>
          </div>
        </div>

        {status === "HIDDEN" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="cursor-not-allowed opacity-50"
                >
                  <Eye />
                  Ver en tienda
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              El producto está oculto, por lo que no tiene página en la tienda.
            </TooltipContent>
          </Tooltip>
        ) : (
          <Button asChild variant="outline" size="sm">
            <Link
              to="/product/$id"
              params={{ id: product.id }}
              target="_blank"
              rel="noreferrer"
            >
              <Eye />
              Ver en tienda
            </Link>
          </Button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="flex flex-col gap-6">
          <ProductReviewCard product={product} />

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Imágenes</CardTitle>
              <CardDescription>
                La imagen principal se muestra en el catálogo y en la ficha del
                producto.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {product.images.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Todavía no hay imágenes para este producto.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {product.images.map((image) => (
                    <div
                      key={image.id}
                      className="overflow-hidden rounded-2xl border bg-muted/20"
                    >
                      <div className="relative aspect-square">
                        <img
                          src={image.imageUrl}
                          alt=""
                          className="size-full object-cover"
                        />
                        {image.isPrimary && (
                          <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                            Principal
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <Button
                          variant={image.isPrimary ? "secondary" : "outline"}
                          size="sm"
                          className="w-full"
                          disabled={image.isPrimary}
                          onClick={() => void markPrimary(image.id)}
                        >
                          {image.isPrimary ? "Principal" : "Hacer principal"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Field>
                <FieldLabel htmlFor="product-image">Agregar imagen</FieldLabel>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploading}
                    onClick={() =>
                      document.getElementById("product-image")?.click()
                    }
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}
                    {uploading ? "Subiendo..." : "Subir imagen"}
                  </Button>
                  <input
                    id="product-image"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) void handleImage(file)
                    }}
                  />
                </div>
                <FieldDescription>
                  La primera imagen del producto queda como principal.
                </FieldDescription>
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Datos de Softix</CardTitle>
              <CardDescription>
                Solo lectura. Se actualizan en la sincronización.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                <InfoRow label="Marca" value={product.brand} />
                <InfoRow label="Referencia" value={product.reference} />
                <InfoRow label="Color" value={product.color} />
                <InfoRow label="Precio" value={formatCop(product.price)} />
                <InfoRow label="Stock" value={product.stock} />
                <InfoRow
                  label="IVA incluido"
                  value={product.saleVat ? "Sí" : "No"}
                />
                <InfoRow
                  label="Última sincronización"
                  value={
                    product.syncedAt
                      ? format(
                          new Date(product.syncedAt),
                          "d MMM yyyy, HH:mm",
                          {
                            locale: es,
                          },
                        )
                      : null
                  }
                />
              </dl>
              {product.softixMissing && (
                <p className="mt-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">
                  Este SKU ya no aparece en Softix. Está oculto en la tienda.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Edición</CardTitle>
              <CardDescription>
                Campos editables del producto en la tienda.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="status">Estado</FieldLabel>
                  <Select
                    value={status}
                    onValueChange={(value) => setStatus(value as ProductStatus)}
                  >
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Activo</SelectItem>
                      <SelectItem value="INACTIVE">Inactivo</SelectItem>
                      <SelectItem value="HIDDEN">Oculto</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="material">Material</FieldLabel>
                  <Input
                    id="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="shape">Forma</FieldLabel>
                  <Input
                    id="shape"
                    value={shape}
                    onChange={(e) => setShape(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="description">Descripción</FieldLabel>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                  />
                </Field>
                <Button
                  className="w-full"
                  disabled={save.isPending}
                  onClick={() => save.mutate()}
                >
                  {save.isPending && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  Guardar cambios
                </Button>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card className="border-destructive/30">
            <CardHeader className="border-b border-destructive/20">
              <CardTitle>Zona de riesgo</CardTitle>
              <CardDescription>
                Quita el producto de la base local. Sus imágenes siguen en la
                galería.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                className="w-full"
                disabled={remove.isPending}
                onClick={() => setConfirmingDelete(true)}
              >
                <Trash2 className="size-4" />
                Eliminar producto
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <PermanentDeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title={`¿Eliminar el producto “${productTitle(product)}”?`}
        description="El producto se eliminará de la base de datos local y no se puede deshacer. Si el SKU sigue en Softix, la sincronización no lo recreará; solo lo hará la importación."
        isPending={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  )
}
