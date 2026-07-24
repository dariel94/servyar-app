import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getTurnosByServicio,
  createTurno,
  updateTurno,
  deleteTurno,
  getAllTurnosActivos,
  getTurnosActivosConHorario,
  getTurnosByEmpleado,
  getTurnosFichaje,
  getTurnosHistoricosByEmpleado,
  getTurnosHistoricosByEmpleados,
} from '../api'
import type { Turno, NuevoTurno } from '../types'

const key = (servicioId: string) => ['turnos', servicioId] as const

export function useTurnos(servicioId: string) {
  return useQuery({
    queryKey: key(servicioId),
    queryFn: () => getTurnosByServicio(servicioId),
    enabled: !!servicioId,
  })
}

export function useCreateTurno(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevoTurno) => createTurno(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}

export function useUpdateTurno(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Turno> }) =>
      updateTurno(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: key(servicioId) })
      const previous = qc.getQueryData<Turno[]>(key(servicioId))
      qc.setQueryData<Turno[]>(key(servicioId), old =>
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

export function useAllTurnosActivos() {
  return useQuery({
    queryKey: ['turnos', 'activos'] as const,
    queryFn: getAllTurnosActivos,
  })
}

export function useTurnosActivosConHorario() {
  return useQuery({
    queryKey: ['turnos', 'activos-horario'] as const,
    queryFn: getTurnosActivosConHorario,
  })
}

export function useTurnosByEmpleado(empleadoId: string) {
  return useQuery({
    queryKey: ['turnos', 'empleado', empleadoId] as const,
    queryFn: () => getTurnosByEmpleado(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useTurnosFichaje(empleadoId: string) {
  return useQuery({
    queryKey: ['turnos', 'fichaje', empleadoId] as const,
    queryFn: () => getTurnosFichaje(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useTurnosHistoricosByEmpleado(empleadoId: string) {
  return useQuery({
    queryKey: ['turnos', 'historicos', empleadoId] as const,
    queryFn: () => getTurnosHistoricosByEmpleado(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useTurnosHistoricosByEmpleados(empleadoIds: string[]) {
  const idsKey = [...empleadoIds].sort().join(',')
  return useQuery({
    queryKey: ['turnos', 'historicos-lote', idsKey] as const,
    queryFn: () => getTurnosHistoricosByEmpleados(empleadoIds),
    enabled: empleadoIds.length > 0,
  })
}

export function useDeleteTurno(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTurno(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(servicioId) }),
  })
}
