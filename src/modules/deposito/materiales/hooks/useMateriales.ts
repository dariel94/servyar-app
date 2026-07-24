import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getMateriales, getMaterialesByServicio, getMaterial, createMaterial, updateMaterial, deleteMaterial,
  getPedidos, getPedido, createPedido, updatePedido, deletePedido, getPedidosPropios,
  getMovimientosMateriales, createMovimientoMaterial,
} from '../api'
import type { Material, MovimientoMaterial, PedidoMaterial } from '../types'

const MAT_KEY    = ['materiales'] as const
const PEDIDO_KEY = ['pedidos_materiales'] as const

/* ── Materiales ── */
export const useMateriales = () =>
  useQuery({ queryKey: MAT_KEY, queryFn: getMateriales })

export const useMaterialesByServicio = (servicioId: string) =>
  useQuery({
    queryKey: [...MAT_KEY, 'servicio', servicioId],
    queryFn: () => getMaterialesByServicio(servicioId),
    enabled: !!servicioId,
  })

export const useMaterial = (id: string) =>
  useQuery({ queryKey: [...MAT_KEY, id], queryFn: () => getMaterial(id), enabled: !!id })

export function useCreateMaterial() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ data, foto }: { data: Partial<Material>; foto?: File | null }) =>
      createMaterial(data, foto),
    onSuccess: () => qc.invalidateQueries({ queryKey: MAT_KEY }),
  })
}

export function useUpdateMaterial() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data, foto }: { id: string; data: Partial<Material>; foto?: File | null }) =>
      updateMaterial(id, data, foto),
    onSuccess: () => qc.invalidateQueries({ queryKey: MAT_KEY }),
  })
}

export function useDeleteMaterial() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteMaterial(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: MAT_KEY }),
  })
}

export const useMovimientosMateriales = (servicioId: string) =>
  useQuery({
    queryKey: [...MAT_KEY, 'movimientos', servicioId],
    queryFn: () => getMovimientosMateriales(servicioId),
    enabled: !!servicioId,
  })

export function useCreateMovimientoMaterial(servicioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<MovimientoMaterial>) => createMovimientoMaterial(data),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: MAT_KEY }),
        qc.invalidateQueries({ queryKey: [...MAT_KEY, 'movimientos', servicioId] }),
      ])
    },
  })
}

/* ── Pedidos ── */
export const usePedidos = () =>
  useQuery({ queryKey: PEDIDO_KEY, queryFn: getPedidos })

export const usePedidosPropios = (userId: string) =>
  useQuery({
    queryKey: [...PEDIDO_KEY, 'propios', userId],
    queryFn: () => getPedidosPropios(userId),
    enabled: !!userId,
  })

export const usePedido = (id: string) =>
  useQuery({ queryKey: [...PEDIDO_KEY, id], queryFn: () => getPedido(id), enabled: !!id })

export function useCreatePedido() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ data, foto }: { data: Partial<PedidoMaterial>; foto?: File | null }) =>
      createPedido(data, foto),
    onSuccess: () => qc.invalidateQueries({ queryKey: PEDIDO_KEY }),
  })
}

export function useUpdatePedido() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PedidoMaterial> }) => updatePedido(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PEDIDO_KEY }),
  })
}

export function useDeletePedido() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deletePedido(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PEDIDO_KEY }),
  })
}
