import { useState, useEffect, useCallback } from 'react'

const LS_KEY = 'servyar_alertas_dismissed'
const SYNC_EVENT = 'servyar:alertas-dismissed'

const today = () => new Date().toISOString().slice(0, 10)

function loadFromStorage(): Set<string> {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return new Set()
    const data = JSON.parse(raw) as Record<string, string>
    const t = today()
    const active = new Set<string>()
    const cleaned: Record<string, string> = {}
    for (const [id, date] of Object.entries(data)) {
      if (date === t) { active.add(id); cleaned[id] = date }
    }
    localStorage.setItem(LS_KEY, JSON.stringify(cleaned))
    return active
  } catch {
    return new Set()
  }
}

export function useDismissedAlertas() {
  const [dismissed, setDismissed] = useState<Set<string>>(loadFromStorage)

  useEffect(() => {
    const sync = () => setDismissed(loadFromStorage())
    window.addEventListener(SYNC_EVENT, sync)
    return () => window.removeEventListener(SYNC_EVENT, sync)
  }, [])

  const dismiss = useCallback((id: string) => {
    try {
      const raw = localStorage.getItem(LS_KEY)
      const data: Record<string, string> = raw ? JSON.parse(raw) : {}
      data[id] = today()
      localStorage.setItem(LS_KEY, JSON.stringify(data))
    } catch { /* ignore */ }
    setDismissed(prev => new Set([...prev, id]))
    window.dispatchEvent(new Event(SYNC_EVENT))
  }, [])

  return { dismissed, dismiss }
}
