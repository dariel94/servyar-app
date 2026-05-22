import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getEmpleados, getEmpleado, createEmpleado, updateEmpleado, deleteEmpleado } from '../api'

export const empleadosKeys = {
  all: ['empleados'] as const,
  list: (search: string) => ['empleados', 'list', search] as const,
  detail: (id: string) => ['empleados', 'detail', id] as const,
}

export function useEmpleados(search = '') {
  return useQuery({
    queryKey: empleadosKeys.list(search),
    queryFn: () => getEmpleados(search),
  })
}

export function useEmpleado(id: string) {
  return useQuery({
    queryKey: empleadosKeys.detail(id),
    queryFn: () => getEmpleado(id),
    enabled: !!id,
  })
}

export function useCreateEmpleado() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: FormData) => createEmpleado(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: empleadosKeys.all }),
  })
}

export function useUpdateEmpleado(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: FormData) => updateEmpleado(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: empleadosKeys.all }),
  })
}

export function useDeleteEmpleado() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteEmpleado(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: empleadosKeys.all }),
  })
}
