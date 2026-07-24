import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getReclamos, getReclamosByServicio, createReclamo, updateReclamo, deleteReclamo } from '../api'
import type { NuevoReclamo, Reclamo } from '../types'

export function useReclamos() {
  return useQuery({
    queryKey: ['reclamos'],
    queryFn:  getReclamos,
  })
}

export function useReclamosByServicio(servicioId: string) {
  return useQuery({
    queryKey: ['reclamos', 'servicio', servicioId],
    queryFn:  () => getReclamosByServicio(servicioId),
    enabled:  !!servicioId,
  })
}

export function useCreateReclamo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevoReclamo) => createReclamo(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reclamos'] }),
  })
}

export function useUpdateReclamo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NuevoReclamo> }) => updateReclamo(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reclamos'] }),
  })
}

export function useDeleteReclamo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteReclamo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reclamos'] }),
  })
}

// Re-export type for consumers
export type { Reclamo }
