import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDocumentos, createDocumento, deleteDocumento } from '../api'

export function useDocumentos(empleadoId: string) {
  return useQuery({
    queryKey: ['documentos', empleadoId],
    queryFn: () => getDocumentos(empleadoId),
    enabled: !!empleadoId,
  })
}

export function useCreateDocumento(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: FormData) => createDocumento(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documentos', empleadoId] }),
  })
}

export function useDeleteDocumento(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteDocumento(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documentos', empleadoId] }),
  })
}
