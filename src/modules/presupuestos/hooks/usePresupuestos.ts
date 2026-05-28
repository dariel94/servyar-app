import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getPresupuestos, getPresupuesto,
  createPresupuesto, updatePresupuesto, deletePresupuesto,
} from '../api'
import type { Presupuesto } from '../types'

export function usePresupuestos() {
  return useQuery({ queryKey: ['presupuestos'], queryFn: getPresupuestos })
}

export function usePresupuesto(id: string) {
  return useQuery({
    queryKey: ['presupuesto', id],
    queryFn:  () => getPresupuesto(id),
    enabled:  !!id,
  })
}

export function useCreatePresupuesto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Presupuesto>) => createPresupuesto(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['presupuestos'] }),
  })
}

export function useUpdatePresupuesto(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Presupuesto>) => updatePresupuesto(id, data),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['presupuestos'] })
      qc.invalidateQueries({ queryKey: ['presupuesto', id] })
    },
  })
}

export function useDeletePresupuesto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deletePresupuesto(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['presupuestos'] }),
  })
}
