import { useEffect, useRef, useId, useState } from 'react'

// Site key de prueba de Cloudflare que siempre aprueba el challenge — funciona
// en cualquier dominio sin cuenta de Cloudflare. Reemplazar por la site key
// real (Cloudflare dashboard → Turnstile) vía VITE_TURNSTILE_SITE_KEY antes
// de pasar a producción. Ver docs/plan-requerimientos-16-7.md Fase 2.
const TEST_SITE_KEY = '1x00000000000000000000AA'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js'

declare global {
  interface Window {
    turnstile?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => string
      remove: (widgetId: string) => void
      reset: (widgetId: string) => void
    }
  }
}

let scriptPromise: Promise<void> | null = null

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('No se pudo cargar Turnstile'))
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

interface TurnstileProps {
  onVerify: (token: string) => void
  onExpire?: () => void
}

export default function Turnstile({ onVerify, onExpire }: TurnstileProps) {
  const containerId = `turnstile-${useId().replace(/:/g, '')}`
  const widgetId = useRef<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || TEST_SITE_KEY

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !window.turnstile) return
        widgetId.current = window.turnstile.render(`#${containerId}`, {
          sitekey: siteKey,
          callback: onVerify,
          'expired-callback': () => onExpire?.(),
        })
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })

    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) {
    return (
      <p className="text-xs text-red-600 text-center">
        No se pudo cargar la verificación de seguridad. Revisá tu conexión o desactivá bloqueadores de
        contenido e intentá de nuevo.
      </p>
    )
  }

  return <div id={containerId} className="flex justify-center" />
}
