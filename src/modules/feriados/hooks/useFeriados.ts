import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFeriadosByServicio, createFeriado, deleteFeriado } from '../api'
import type { NuevoFeriadoServicio } from '../types'

const key = (servicioId: string) => ['feriados', servicioId] as const

export function useFeriados(servicioId: string) {
  return useQuery({
    queryKey: key(servicioId),
    queryFn: () => getFeriadosByServicio(servicioId),
    enabled: !!servicioId,
  })
}

export function useCreateFeriado(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevoFeriadoServicio) => createFeriado(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}

export function useDeleteFeriado(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteFeriado(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}
