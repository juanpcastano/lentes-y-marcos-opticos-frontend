import type { WompiCheckout } from "#/services/checkout"

interface WompiTransactionResult {
  transaction?: {
    id?: string
    status?: string
  }
}

interface WompiWidget {
  open: (callback: (result: WompiTransactionResult) => void) => void
}

interface WompiWidgetConstructor {
  new (config: {
    currency: string
    amountInCents: number
    reference: string
    publicKey: string
    signature: { integrity: string }
  }): WompiWidget
}

declare global {
  interface Window {
    WidgetCheckout?: WompiWidgetConstructor
  }
}

let widgetScriptPromise: Promise<void> | null = null

function loadWidgetScript(): Promise<void> {
  if (window.WidgetCheckout) return Promise.resolve()
  if (widgetScriptPromise) return widgetScriptPromise

  widgetScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = "https://checkout.wompi.co/widget.js"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      widgetScriptPromise = null
      reject(new Error("No pudimos cargar el widget de Wompi"))
    }
    document.head.appendChild(script)
  })

  return widgetScriptPromise
}

export async function openWompiWidget(
  payment: WompiCheckout,
  onResult: (result: WompiTransactionResult) => void,
  onClose?: () => void,
): Promise<void> {
  await loadWidgetScript()
  if (!window.WidgetCheckout) {
    throw new Error("El widget de Wompi no está disponible")
  }

  const widget = new window.WidgetCheckout({
    currency: payment.currency,
    amountInCents: payment.amountInCents,
    reference: payment.reference,
    publicKey: payment.publicKey,
    signature: { integrity: payment.integritySignature },
  })
  let finished = false
  const observer = new MutationObserver(() => {
    const modal = document.querySelector(".waybox-modal:not([hidden])")
    if (modal?.classList.contains("waybox-modal-final-close")) {
      observer.disconnect()
      if (!finished) {
        finished = true
        onClose?.()
      }
    }
  })

  widget.open((result) => {
    finished = true
    observer.disconnect()
    onResult(result)
  })
  observer.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "hidden"],
  })
}
