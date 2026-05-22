import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getLocalizaciones, createLocalizacion, updateLocalizacion, deleteLocalizacion } from '../api'
import type { Localizacion } from '../types'

const key = (clienteId: string) => ['localizaciones', clienteId] as const

export function useLocalizaciones(clienteId: string) {
  return useQuery({
    queryKey: key(clienteId),
    queryFn:  () => getLocalizaciones(clienteId),
    enabled:  !!clienteId,
  })
}

export function useCreateLocalizacion(clienteId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Localizacion>) => createLocalizacion({ ...data, cliente: clienteId }),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(clienteId) }),
  })
}

export function useUpdateLocalizacion(clienteId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Localizacion> }) =>
      updateLocalizacion(id, data),

    // Optimistic update: cambia el cache inmediatamente sin esperar al servidor
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: key(clienteId) })
      const previous = qc.getQueryData<Localizacion[]>(key(clienteId))
      qc.setQueryData<Localizacion[]>(key(clienteId), old =>
        old?.map(loc => loc.id === id ? { ...loc, ...data } : loc)
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      // Revierte si el servidor rechaza
      if (context?.previous) {
        qc.setQueryData(key(clienteId), context.previous)
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key(clienteId) }),
  })
}

export function useDeleteLocalizacion(clienteId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLocalizacion(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(clienteId) }),
  })
}
