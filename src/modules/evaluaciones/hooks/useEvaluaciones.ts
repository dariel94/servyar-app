import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getEvaluacionesByEmpleado, createEvaluacion, updateEvaluacion, deleteEvaluacion } from '../api'
import type { Evaluacion } from '../types'

const key = (empleadoId: string) => ['evaluaciones', empleadoId] as const

export function useEvaluaciones(empleadoId: string) {
  return useQuery({
    queryKey: key(empleadoId),
    queryFn:  () => getEvaluacionesByEmpleado(empleadoId),
    enabled:  !!empleadoId,
  })
}

export function useCreateEvaluacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Evaluacion>) => createEvaluacion(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useUpdateEvaluacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Evaluacion> }) => updateEvaluacion(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useDeleteEvaluacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteEvaluacion(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}
