import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getOperativos, getOperativo,
  createOperativo, updateOperativo, deleteOperativo,
  getAsignacionesOperativo, createAsignacionOperativo, deleteAsignacionOperativo,
} from '../api'
import type { Operativo, AsignacionOperativo } from '../types'

// ── Operativos ────────────────────────────────────────────────────────────────

export function useOperativos() {
  return useQuery({ queryKey: ['operativos'], queryFn: getOperativos })
}

export function useOperativo(id: string) {
  return useQuery({
    queryKey: ['operativo', id],
    queryFn:  () => getOperativo(id),
    enabled:  !!id,
  })
}

export function useCreateOperativo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Operativo>) => createOperativo(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['operativos'] }),
  })
}

export function useUpdateOperativo(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Operativo>) => updateOperativo(id, data),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['operativos'] })
      qc.invalidateQueries({ queryKey: ['operativo', id] })
    },
  })
}

export function useDeleteOperativo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteOperativo(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['operativos'] }),
  })
}

// ── Asignaciones ──────────────────────────────────────────────────────────────

const asigKey = (id: string) => ['asig-operativo', id] as const

export function useAsignacionesOperativo(operativoId: string) {
  return useQuery({
    queryKey: asigKey(operativoId),
    queryFn:  () => getAsignacionesOperativo(operativoId),
    enabled:  !!operativoId,
  })
}

export function useCreateAsignacionOperativo(operativoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<AsignacionOperativo>) => createAsignacionOperativo(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: asigKey(operativoId) }),
  })
}

export function useDeleteAsignacionOperativo(operativoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteAsignacionOperativo(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: asigKey(operativoId) }),
  })
}
