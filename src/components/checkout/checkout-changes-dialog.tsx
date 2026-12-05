import { AlertTriangle, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog"
import { Button } from "#/components/ui/button"
import { formatCop } from "#/services/orders"
import type { CheckoutSession } from "#/services/checkout"

export function CheckoutChangesDialog({
  open,
  onOpenChange,
  session,
  pending,
  onContinue,
  onBackToCart,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: CheckoutSession | null
  pending: boolean
  onContinue: () => void
  onBackToCart: () => void
}) {
  if (!session) return null

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!pending) onOpenChange(value)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-amber-600" />
            <DialogTitle>Actualizamos tu pedido</DialogTitle>
          </div>
          <DialogDescription>
            El precio o la disponibilidad de algunos productos cambió. Revisa el
            nuevo total antes de pagar.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {session.warnings.map((warning, index) => {
              const line =
                session.items.find(
                  (item) =>
                    item.productId === warning.productId ||
                    item.sku === warning.sku,
                ) ?? null
              const name = line?.name ?? warning.sku ?? "Producto"
              return (
                <div
                  key={`${warning.code}-${warning.sku ?? index}`}
                  className="rounded-lg border bg-muted/30 p-3 text-sm"
                >
                  {warning.code === "PRICE_CHANGED" ? (
                    <p>
                      El precio de <span className="font-medium">{name}</span>{" "}
                      cambió de{" "}
                      {formatCop(
                        line?.previousUnitPrice ?? line?.unitPrice ?? 0,
                      )}{" "}
                      a {formatCop(line?.unitPrice ?? 0)}.
                    </p>
                  ) : (
                    <p>
                      Solo quedan {line?.quantity ?? 0} unidades de{" "}
                      <span className="font-medium">{name}</span>. Ajustamos la
                      cantidad.
                    </p>
                  )}
                </div>
              )
            })}
          </div>

          <div className="rounded-xl border bg-muted/30 p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Total anterior</span>
              <span className="tabular-nums">
                {formatCop(session.previousTotal)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-medium">Nuevo total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatCop(session.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onBackToCart}
              disabled={pending}
            >
              Revisar carrito
            </Button>
            <Button type="button" onClick={onContinue} disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Validando...
                </>
              ) : (
                "Continuar y pagar"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
