import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCostosByServicio, createCostoItem, updateCostoItem, deleteCostoItem } from '../api'
import type { CostoItem } from '../types'

const key = (servicioId: string, periodo?: string) =>
  ['costos', servicioId, periodo ?? 'all'] as const

export function useCostos(servicioId: string, periodo?: string) {
  return useQuery({
    queryKey: key(servicioId, periodo),
    queryFn:  () => getCostosByServicio(servicioId, periodo),
    enabled:  !!servicioId,
  })
}

export function useCreateCostoItem(servicioId: string, periodo?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<CostoItem>) => createCostoItem(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(servicioId, periodo) }),
  })
}

export function useUpdateCostoItem(servicioId: string, periodo?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CostoItem> }) => updateCostoItem(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(servicioId, periodo) }),
  })
}

export function useDeleteCostoItem(servicioId: string, periodo?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCostoItem(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(servicioId, periodo) }),
  })
}
