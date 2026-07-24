import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getVisitas,
  getVisitasByServicio,
  createVisita,
  deleteVisita,
} from '../api'
import type { NuevaVisita } from '../types'

// ── Visitas ───────────────────────────────────────────────────────────────────

export function useVisitas() {
  return useQuery({
    queryKey: ['visitas'],
    queryFn:  () => getVisitas(),
  })
}

export function useVisitasByServicio(servicioId: string) {
  return useQuery({
    queryKey: ['visitas', 'servicio', servicioId],
    queryFn:  () => getVisitasByServicio(servicioId),
    enabled:  !!servicioId,
  })
}

export function useCreateVisita() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevaVisita) => createVisita(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitas'] })
    },
  })
}

export function useDeleteVisita() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteVisita(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitas'] })
    },
  })
}
