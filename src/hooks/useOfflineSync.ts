import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { createFichada } from '../modules/asistencia/api'
import { contarFichadasPendientes, eliminarFichadaPendiente, getFichadasPendientes } from '../lib/offlineQueue'

// Sin Background Sync API: mientras la app/PWA esté abierta, se reintenta al
// reconectar y además cada una hora (limitación documentada — ver
// docs/plan-requerimientos-16-7.md Fase 0).
const REINTENTO_MS = 60 * 60 * 1000

async function sincronizarPendientes(qc: QueryClient) {
  for (const f of await getFichadasPendientes()) {
    try {
      await createFichada(f)
      await eliminarFichadaPendiente(f.localId)
    } catch {
      // se reintenta en el próximo ciclo — no cortar el loop por una fichada que falla
    }
  }
  qc.invalidateQueries({ queryKey: ['ultima-fichada'] })
  qc.invalidateQueries({ queryKey: ['fichadas-propias'] })
  qc.invalidateQueries({ queryKey: ['asistencias'] })
  qc.invalidateQueries({ queryKey: ['fichadas-pendientes'] })
}

export function useOfflineSync() {
  const qc = useQueryClient()

  const { data: pendientes = 0 } = useQuery({
    queryKey: ['fichadas-pendientes'],
    queryFn: contarFichadasPendientes,
    refetchInterval: 30_000,
  })

  const sync = useMutation({
    mutationFn: () => sincronizarPendientes(qc),
  })

  useEffect(() => {
    const { mutate } = sync
    const disparar = () => { if (navigator.onLine) mutate() }
    disparar()

    window.addEventListener('online', disparar)
    const interval = setInterval(disparar, REINTENTO_MS)

    return () => {
      window.removeEventListener('online', disparar)
      clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { pendientes, sincronizando: sync.isPending, sincronizarAhora: () => sync.mutate() }
}
