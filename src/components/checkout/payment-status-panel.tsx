import { CheckCircle2, CircleX, Clock3, Loader2 } from "lucide-react"
import { Button } from "#/components/ui/button"
import { Card, CardContent } from "#/components/ui/card"

export type PaymentStatusView = "CONFIRMING" | "PENDING" | "DECLINED" | null

export function PaymentStatusPanel({
  status,
  onViewOrders,
  onContinue,
}: {
  status: PaymentStatusView
  onViewOrders: () => void
  onContinue: () => void
}) {
  if (!status) return null

  const confirming = status === "CONFIRMING"
  const pending = status === "PENDING"

  return (
    <Card role="status" aria-live="polite" className="mx-auto max-w-xl">
      <CardContent className="flex flex-col items-center p-8 text-center">
        <div className="mb-6 flex size-24 items-center justify-center rounded-full bg-primary/15 text-primary">
          {confirming ? (
            <Loader2 className="size-12 animate-spin" />
          ) : pending ? (
            <Clock3 className="size-12" />
          ) : (
            <CircleX className="size-12 text-destructive" />
          )}
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {confirming
            ? "Confirmando tu pago…"
            : pending
              ? "Pago pendiente de confirmación"
              : "Pago no aprobado"}
        </h2>
        <p className="mt-2 text-balance text-muted-foreground">
          {confirming
            ? "Estamos esperando la confirmación final para preparar tu pedido."
            : pending
              ? "El pago fue recibido por la pasarela, pero todavía no tenemos la confirmación final del pedido."
              : "La transacción no fue aprobada. Puedes revisar el método de pago e intentarlo nuevamente."}
        </p>
        {!confirming && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {pending && (
              <Button variant="outline" onClick={onViewOrders}>
                Ver mis pedidos
              </Button>
            )}
            <Button onClick={onContinue}>
              {pending ? "Volver a la tienda" : "Volver al checkout"}
            </Button>
          </div>
        )}
        {confirming && (
          <CheckCircle2 className="mt-6 size-5 text-primary/70" aria-hidden />
        )}
      </CardContent>
    </Card>
  )
}
