import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getEmpleados, getEmpleado, createEmpleado, updateEmpleado, deleteEmpleado, linkUsuarioEmpleado, getEmpleadoByUsuario, getEmpleadosACargo } from '../api'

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

export function useLinkUsuario(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (usuarioId: string | null) => linkUsuarioEmpleado(empleadoId, usuarioId),
    onSuccess: () => qc.invalidateQueries({ queryKey: empleadosKeys.detail(empleadoId) }),
  })
}

export function useEmpleadoByUsuario(usuarioId: string) {
  return useQuery({
    queryKey: ['empleado-por-usuario', usuarioId],
    queryFn: () => getEmpleadoByUsuario(usuarioId),
    enabled: !!usuarioId,
  })
}

export function useEmpleadosACargo(encargadoEmpleadoId: string) {
  return useQuery({
    queryKey: ['empleados-a-cargo', encargadoEmpleadoId],
    queryFn: () => getEmpleadosACargo(encargadoEmpleadoId),
    enabled: !!encargadoEmpleadoId,
  })
}
