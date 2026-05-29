import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getLicenciasByEmpleado, createLicencia, updateLicencia, deleteLicencia, getAllLicenciasAprobadas, getLicenciasPendientes } from '../api'
import type { Licencia } from '../types'

const key = (empleadoId: string) => ['licencias', empleadoId] as const

export function useLicencias(empleadoId: string) {
  return useQuery({
    queryKey: key(empleadoId),
    queryFn:  () => getLicenciasByEmpleado(empleadoId),
    enabled:  !!empleadoId,
  })
}

export function useCreateLicencia(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Licencia>) => createLicencia(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useUpdateLicencia(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Licencia> }) => updateLicencia(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useAllLicenciasAprobadas() {
  return useQuery({
    queryKey: ['licencias', 'aprobadas'] as const,
    queryFn:  getAllLicenciasAprobadas,
  })
}

export function useLicenciasPendientes() {
  return useQuery({
    queryKey: ['licencias', 'pendientes'] as const,
    queryFn:  getLicenciasPendientes,
  })
}

export function useDeleteLicencia(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLicencia(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}
