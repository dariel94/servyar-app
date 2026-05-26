import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getAsignacionesByServicio,
  createAsignacion,
  updateAsignacion,
  deleteAsignacion,
  getAllAsignacionesActivas,
  getAsignacionesByEmpleado,
  getAsignacionesFichaje,
} from '../api'
import type { Asignacion, NuevaAsignacion } from '../types'

const key = (servicioId: string) => ['asignaciones', servicioId] as const

export function useAsignaciones(servicioId: string) {
  return useQuery({
    queryKey: key(servicioId),
    queryFn: () => getAsignacionesByServicio(servicioId),
    enabled: !!servicioId,
  })
}

export function useCreateAsignacion(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevaAsignacion) => createAsignacion(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}

export function useUpdateAsignacion(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Asignacion> }) =>
      updateAsignacion(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: key(servicioId) })
      const previous = qc.getQueryData<Asignacion[]>(key(servicioId))
      qc.setQueryData<Asignacion[]>(key(servicioId), old =>
        old?.map(a => a.id === id ? { ...a, ...data } : a),
      )
      return { previous }
    },
    onError: (_, __, context) => {
      if (context?.previous) qc.setQueryData(key(servicioId), context.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}

export function useAllAsignacionesActivas() {
  return useQuery({
    queryKey: ['asignaciones', 'activas'] as const,
    queryFn: getAllAsignacionesActivas,
  })
}

export function useAsignacionesByEmpleado(empleadoId: string) {
  return useQuery({
    queryKey: ['asignaciones', 'empleado', empleadoId] as const,
    queryFn: () => getAsignacionesByEmpleado(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useAsignacionesFichaje(empleadoId: string) {
  return useQuery({
    queryKey: ['asignaciones', 'fichaje', empleadoId] as const,
    queryFn: () => getAsignacionesFichaje(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useDeleteAsignacion(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteAsignacion(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}
