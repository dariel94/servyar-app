import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getNovedadesByEmpleado, createNovedad, updateNovedad, deleteNovedad } from '../api'
import type { Novedad } from '../types'

const key = (empleadoId: string) => ['novedades', empleadoId] as const

export function useNovedades(empleadoId: string) {
  return useQuery({
    queryKey: key(empleadoId),
    queryFn:  () => getNovedadesByEmpleado(empleadoId),
    enabled:  !!empleadoId,
  })
}

export function useCreateNovedad(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Novedad>) => createNovedad(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useUpdateNovedad(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Novedad> }) => updateNovedad(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useDeleteNovedad(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteNovedad(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}
