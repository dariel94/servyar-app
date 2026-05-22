import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getClientes, getCliente, createCliente, updateCliente, deleteCliente } from '../api'
import type { Cliente } from '../types'

export const clientesKeys = {
  all:    ['clientes'] as const,
  list:   (search: string) => ['clientes', 'list', search] as const,
  detail: (id: string)     => ['clientes', 'detail', id] as const,
}

export function useClientes(search = '') {
  return useQuery({
    queryKey: clientesKeys.list(search),
    queryFn:  () => getClientes(search),
  })
}

export function useCliente(id: string) {
  return useQuery({
    queryKey: clientesKeys.detail(id),
    queryFn:  () => getCliente(id),
    enabled:  !!id,
  })
}

export function useCreateCliente() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Cliente>) => createCliente(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: clientesKeys.all }),
  })
}

export function useUpdateCliente(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Cliente>) => updateCliente(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: clientesKeys.all }),
  })
}

export function useDeleteCliente() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCliente(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: clientesKeys.all }),
  })
}
