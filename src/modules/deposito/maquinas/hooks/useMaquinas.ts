import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getMaquinas, getMaquinasByServicio, getMaquina, createMaquina, updateMaquina, deleteMaquina,
  getMantenimientosByMaquina, getUltimosTraslados, createMantenimiento, updateMantenimiento, deleteMantenimiento,
} from '../api'
import type { Maquina, NuevoMantenimiento, Mantenimiento } from '../types'

const KEY = ['maquinas'] as const
const MKEY = (maquinaId: string) => ['mantenimientos', maquinaId] as const

// ── Máquinas ──────────────────────────────────────────────────────────────────

export const useMaquinas = () =>
  useQuery({ queryKey: KEY, queryFn: getMaquinas })

export const useMaquinasByServicio = (servicioId: string) =>
  useQuery({
    queryKey: [...KEY, 'servicio', servicioId],
    queryFn: () => getMaquinasByServicio(servicioId),
    enabled: !!servicioId,
  })

export const useMaquina = (id: string) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => getMaquina(id), enabled: !!id })

export function useCreateMaquina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ data, foto }: { data: Partial<Maquina>; foto?: File | null }) =>
      createMaquina(data, foto),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useUpdateMaquina() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data, foto }: { id: string; data: Partial<Maquina>; foto?: File | null }) =>
      updateMaquina(id, data, foto),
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

// Último traslado por máquina, para el filtro por servicio de MaquinasPage (Fase 7)
export const useUltimosTraslados = () =>
  useQuery({ queryKey: ['mantenimientos', 'traslados'], queryFn: getUltimosTraslados })

export function useCreateMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevoMantenimiento) => createMantenimiento(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: MKEY(maquinaId) })
      qc.invalidateQueries({ queryKey: KEY }) // para refrescar fecha_ultimo_mantenimiento
      qc.invalidateQueries({ queryKey: ['mantenimientos', 'traslados'] })
    },
  })
}

export function useUpdateMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<NuevoMantenimiento> }) =>
      updateMantenimiento(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: MKEY(maquinaId) })
      qc.invalidateQueries({ queryKey: ['mantenimientos', 'traslados'] })
    },
  })
}

export function useDeleteMantenimiento(maquinaId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteMantenimiento(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: MKEY(maquinaId) })
      qc.invalidateQueries({ queryKey: ['mantenimientos', 'traslados'] })
    },
  })
}

export type { Mantenimiento }
