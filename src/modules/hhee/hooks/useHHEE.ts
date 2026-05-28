import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getHHEEByEmpleado, createHHEE, updateHHEE, deleteHHEE } from '../api'
import type { HHEE } from '../types'

const key = (empleadoId: string) => ['hhee', empleadoId] as const

export function useHHEE(empleadoId: string) {
  return useQuery({
    queryKey: key(empleadoId),
    queryFn:  () => getHHEEByEmpleado(empleadoId),
    enabled:  !!empleadoId,
  })
}

export function useCreateHHEE(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<HHEE>) => createHHEE(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useUpdateHHEE(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HHEE> }) => updateHHEE(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useDeleteHHEE(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteHHEE(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}
