import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createFichada,
  getUltimaFichada,
  getFichadasPropias,
  getAsistencias,
  getFichadasByServicio,
  type CreateFichadaData,
  type GetAsistenciasOpts,
} from '../api'

export function useUltimaFichada(empleadoId: string) {
  return useQuery({
    queryKey: ['ultima-fichada', empleadoId],
    queryFn: () => getUltimaFichada(empleadoId),
    enabled: !!empleadoId,
    refetchInterval: 30_000, // refresca cada 30s por si otro dispositivo fichó
  })
}

export function useFichadasPropias(empleadoId: string, fecha: string) {
  return useQuery({
    queryKey: ['fichadas-propias', empleadoId, fecha],
    queryFn: () => getFichadasPropias(empleadoId, fecha),
    enabled: !!empleadoId && !!fecha,
  })
}

export function useCreateFichada() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateFichadaData) => createFichada(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['ultima-fichada', vars.empleado] })
      qc.invalidateQueries({ queryKey: ['fichadas-propias', vars.empleado] })
      qc.invalidateQueries({ queryKey: ['asistencias'] })
    },
  })
}

export function useAsistencias(opts: GetAsistenciasOpts = {}) {
  return useQuery({
    queryKey: ['asistencias', opts],
    queryFn: () => getAsistencias(opts),
  })
}

export function useFichadasByServicio(servicioId: string, fecha?: string) {
  const day = fecha ?? new Date().toISOString().slice(0, 10)
  return useQuery({
    queryKey: ['fichadas-servicio', servicioId, day],
    queryFn:  () => getFichadasByServicio(servicioId, day),
    enabled:  !!servicioId,
    refetchInterval: 60_000,   // refresca cada minuto automáticamente
  })
}
