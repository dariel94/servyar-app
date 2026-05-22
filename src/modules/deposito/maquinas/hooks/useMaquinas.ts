import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMaquinas, getMaquina, createMaquina, updateMaquina, deleteMaquina } from '../api'
import type { Maquina } from '../types'

const KEY = ['maquinas'] as const

export const useMaquinas = () =>
  useQuery({ queryKey: KEY, queryFn: getMaquinas })

export const useMaquina = (id: string) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => getMaquina(id), enabled: !!id })

export function useCreateMaquina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Maquina>) => createMaquina(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useUpdateMaquina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Maquina> }) => updateMaquina(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useDeleteMaquina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteMaquina(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
