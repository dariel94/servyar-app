import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getServicios, getServicio, getServiciosByCliente,
  createServicio, updateServicio, deleteServicio,
} from '../api'
import type { Servicio } from '../types'

export const serviciosKeys = {
  all:          ['servicios'] as const,
  list:         (search: string)     => ['servicios', 'list', search] as const,
  detail:       (id: string)         => ['servicios', 'detail', id] as const,
  byCliente:    (clienteId: string)  => ['servicios', 'cliente', clienteId] as const,
}

export function useServicios(search = '') {
  return useQuery({
    queryKey: serviciosKeys.list(search),
    queryFn:  () => getServicios(search),
  })
}

export function useServicio(id: string) {
  return useQuery({
    queryKey: serviciosKeys.detail(id),
    queryFn:  () => getServicio(id),
    enabled:  !!id,
  })
}

export function useServiciosByCliente(clienteId: string) {
  return useQuery({
    queryKey: serviciosKeys.byCliente(clienteId),
    queryFn:  () => getServiciosByCliente(clienteId),
    enabled:  !!clienteId,
  })
}

export function useCreateServicio() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Servicio>) => createServicio(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: serviciosKeys.all }),
  })
}

export function useUpdateServicio(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Servicio>) => updateServicio(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: serviciosKeys.all }),
  })
}

export function useDeleteServicio() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteServicio(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: serviciosKeys.all }),
  })
}
