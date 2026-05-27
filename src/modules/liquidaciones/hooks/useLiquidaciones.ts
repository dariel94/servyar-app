import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getLiquidacionesByEmpleado,
  createLiquidacion,
  updateLiquidacion,
  deleteLiquidacion,
} from '../api'
import type { Liquidacion, NuevaLiquidacion } from '../types'

const key = (empleadoId: string) => ['liquidaciones', empleadoId] as const

export function useLiquidaciones(empleadoId: string) {
  return useQuery({
    queryKey: key(empleadoId),
    queryFn:  () => getLiquidacionesByEmpleado(empleadoId),
    enabled:  !!empleadoId,
  })
}

export function useCreateLiquidacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NuevaLiquidacion) => createLiquidacion(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useUpdateLiquidacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Liquidacion> }) =>
      updateLiquidacion(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}

export function useDeleteLiquidacion(empleadoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLiquidacion(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: key(empleadoId) }),
  })
}
