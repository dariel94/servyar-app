import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getHHEEByEmpleado, createHHEE, updateHHEE, deleteHHEE, getHHEEPendientes, cambiarEstadoHHEE, getHHEEAprobadasByEmpleados } from '../api'
import type { EstadoHHEE, HHEE } from '../types'

const key = (empleadoId: string) => ['hhee', empleadoId] as const
const pendientesKey = ['hhee', 'pendientes'] as const

// Invalidación amplia por prefijo 'hhee': cubre tanto la lista por empleado
// (legajo) como la de pendientes (panel de aprobación), que pueden cambiar
// juntas con cualquier mutación de este módulo. Se invalida también la key
// específica del empleado para no depender solo del matching por prefijo.
function invalidarHHEE(qc: ReturnType<typeof useQueryClient>, empleadoId?: string) {
  if (empleadoId) qc.invalidateQueries({ queryKey: key(empleadoId) })
  qc.invalidateQueries({ queryKey: ['hhee'] })
}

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
    onSuccess:  () => invalidarHHEE(qc, empleadoId),
  })
}

export function useUpdateHHEE(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HHEE> }) => updateHHEE(id, data),
    onSuccess:  () => invalidarHHEE(qc, empleadoId),
  })
}

export function useDeleteHHEE(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteHHEE(id),
    onSuccess:  () => invalidarHHEE(qc, empleadoId),
  })
}

export function useHHEEPendientes() {
  return useQuery({
    queryKey: pendientesKey,
    queryFn:  getHHEEPendientes,
  })
}

export function useCrearHHEEDesdePanel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<HHEE>) => createHHEE(data),
    onSuccess:  () => invalidarHHEE(qc),
  })
}

export function useCambiarEstadoHHEE() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, estado, aprobadoPorId }: { id: string; estado: EstadoHHEE; aprobadoPorId: string }) =>
      cambiarEstadoHHEE(id, estado, aprobadoPorId),
    onSuccess:  () => invalidarHHEE(qc),
  })
}

export function useHHEEAprobadasByEmpleados(empleadoIds: string[], fechaDesde: string, fechaHasta: string) {
  const idsKey = [...empleadoIds].sort().join(',')
  return useQuery({
    queryKey: ['hhee', 'aprobadas-lote', idsKey, fechaDesde, fechaHasta] as const,
    queryFn:  () => getHHEEAprobadasByEmpleados(empleadoIds, fechaDesde, fechaHasta),
    enabled:  empleadoIds.length > 0,
  })
}
