import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getVisitas,
  getVisitasByServicio,
  createVisita,
  deleteVisita,
  getCapacitaciones,
  getCapacitacionesByServicio,
  createCapacitacion,
  updateCapacitacion,
  deleteCapacitacion,
} from '../api'
import type { NuevaVisita, NuevaCapacitacion, Capacitacion } from '../types'

// ── Visitas ───────────────────────────────────────────────────────────────────

export function useVisitas() {
  return useQuery({
    queryKey: ['visitas'],
    queryFn:  () => getVisitas(),
  })
}

export function useVisitasByServicio(servicioId: string) {
  return useQuery({
    queryKey: ['visitas', 'servicio', servicioId],
    queryFn:  () => getVisitasByServicio(servicioId),
    enabled:  !!servicioId,
  })
}

export function useCreateVisita() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevaVisita) => createVisita(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitas'] })
    },
  })
}

export function useDeleteVisita() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteVisita(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitas'] })
    },
  })
}

// ── Capacitaciones ────────────────────────────────────────────────────────────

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
