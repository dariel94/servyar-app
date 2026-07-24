import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getCapacitaciones,
  getCapacitacionesByServicio,
  createCapacitacion,
  updateCapacitacion,
  deleteCapacitacion,
} from '../api'
import type { NuevaCapacitacion, Capacitacion } from '../types'

export function useCapacitaciones() {
  return useQuery({
    queryKey: ['capacitaciones'],
    queryFn:  () => getCapacitaciones(),
  })
}

export function useCapacitacionesByServicio(servicioId: string) {
  return useQuery({
    queryKey: ['capacitaciones', 'servicio', servicioId],
    queryFn:  () => getCapacitacionesByServicio(servicioId),
    enabled:  !!servicioId,
  })
}

export function useCreateCapacitacion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevaCapacitacion) => createCapacitacion(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['capacitaciones'] })
    },
  })
}

export function useUpdateCapacitacion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NuevaCapacitacion> }) =>
      updateCapacitacion(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['capacitaciones'] })
    },
  })
}

export function useDeleteCapacitacion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCapacitacion(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['capacitaciones'] })
    },
  })
}

export function useCapacitacionesByEmpleado(empleadoId: string) {
  return useQuery({
    queryKey: ['capacitaciones', 'empleado', empleadoId],
    queryFn:  async () => {
      const all = await getCapacitaciones(500)
      return all.filter(c =>
        Array.isArray(c.empleados_presentes) &&
        c.empleados_presentes.some(e => e.id === empleadoId),
      )
    },
    enabled: !!empleadoId,
  })
}

// Re-export type for consumers
export type { Capacitacion }
