import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog"
import { Button } from "#/components/ui/button"
import { formatCop } from "#/services/orders"
import { Loader2, LockKeyhole } from "lucide-react"

export function WompiMockDialog({
  open,
  onOpenChange,
  total,
  pending,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  pending: boolean
  onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-primary px-2 py-1 text-xs font-bold tracking-wide text-primary-foreground">
              Wompi
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              Pago simulado
            </span>
          </div>
          <DialogTitle>Confirmar pago</DialogTitle>
          <DialogDescription>
            Esta ventana reemplaza temporalmente la pasarela de Wompi. Al
            confirmar, tu pedido quedará pagado.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col gap-4">
          <div className="rounded-xl border bg-muted/30 p-5 text-center">
            <p className="text-sm text-muted-foreground">Total a pagar</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              {formatCop(total)}
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={onConfirm} disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <LockKeyhole className="size-4" />
                  Pagar
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
