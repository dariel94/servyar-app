import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getUniformesByEmpleado, getAllUniformes, createUniforme, updateUniforme, deleteUniforme } from '../api'
import type { Uniforme } from '../types'

const key = (empleadoId: string) => ['uniformes', empleadoId] as const

export const useUniformes = (empleadoId: string) =>
  useQuery({ queryKey: key(empleadoId), queryFn: () => getUniformesByEmpleado(empleadoId), enabled: !!empleadoId })

export const useAllUniformes = () =>
  useQuery({ queryKey: ['uniformes', 'todos'], queryFn: getAllUniformes })

// Las mutaciones invalidan la query del empleado puntual y también el prefijo
// completo 'uniformes' (que cubre la vista global /uniformes, Fase 6).
export function useCreateUniforme(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Uniforme>) => createUniforme(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: key(empleadoId) }); qc.invalidateQueries({ queryKey: ['uniformes'] }) },
  })
}

export function useUpdateUniforme(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Uniforme> }) => updateUniforme(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: key(empleadoId) }); qc.invalidateQueries({ queryKey: ['uniformes'] }) },
  })
}

export function useDeleteUniforme(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteUniforme(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: key(empleadoId) }); qc.invalidateQueries({ queryKey: ['uniformes'] }) },
  })
}
