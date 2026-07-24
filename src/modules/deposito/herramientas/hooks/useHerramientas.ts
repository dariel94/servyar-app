import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createHerramienta, deleteHerramienta, getHerramientasByServicio, updateHerramienta } from '../api'
import type { Herramienta } from '../types'

const KEY = ['herramientas'] as const

export const useHerramientasByServicio = (servicioId: string) =>
  useQuery({
    queryKey: [...KEY, servicioId],
    queryFn: () => getHerramientasByServicio(servicioId),
    enabled: !!servicioId,
  })

export function useCreateHerramienta() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Herramienta>) => createHerramienta(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useUpdateHerramienta() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Herramienta> }) =>
      updateHerramienta(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useDeleteHerramienta() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteHerramienta,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
