import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getUsuarios,
  getUsuario,
  createUsuario,
  updateUsuario,
  type CreateUsuarioData,
  type UpdateUsuarioData,
} from '../api'

export function useUsuarios(search?: string) {
  return useQuery({
    queryKey: ['usuarios', search ?? ''],
    queryFn:  () => getUsuarios(search),
  })
}

export function useUsuario(id: string) {
  return useQuery({
    queryKey: ['usuarios', id],
    queryFn:  () => getUsuario(id),
    enabled:  !!id,
  })
}

export function useCreateUsuario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateUsuarioData) => createUsuario(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['usuarios'] }),
  })
}

export function useUpdateUsuario(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateUsuarioData) => updateUsuario(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['usuarios'] })
      qc.invalidateQueries({ queryKey: ['usuarios', id] })
    },
  })
}
