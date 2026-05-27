import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getMaquinas, getMaquina, createMaquina, updateMaquina, deleteMaquina,
  getMantenimientosByMaquina, createMantenimiento, updateMantenimiento, deleteMantenimiento,
} from '../api'
import type { Maquina, NuevoMantenimiento, Mantenimiento } from '../types'

const KEY = ['maquinas'] as const
const MKEY = (maquinaId: string) => ['mantenimientos', maquinaId] as const

// ── Máquinas ──────────────────────────────────────────────────────────────────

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

// ── Mantenimientos ────────────────────────────────────────────────────────────

export const useMantenimientosByMaquina = (maquinaId: string) =>
  useQuery({
    queryKey: MKEY(maquinaId),
    queryFn:  () => getMantenimientosByMaquina(maquinaId),
    enabled:  !!maquinaId,
  })

export function useCreateMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevoMantenimiento) => createMantenimiento(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: MKEY(maquinaId) })
      qc.invalidateQueries({ queryKey: KEY }) // para refrescar fecha_ultimo_mantenimiento
    },
  })
}

export function useUpdateMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NuevoMantenimiento> }) =>
      updateMantenimiento(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: MKEY(maquinaId) }),
  })
}

export function useDeleteMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteMantenimiento(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: MKEY(maquinaId) }),
  })
}

export type { Mantenimiento }
