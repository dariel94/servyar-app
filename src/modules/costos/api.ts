import { pb } from '../../lib/pocketbase'
import type { CostoItem } from './types'

export function getCostosByServicio(servicioId: string, periodo?: string) {
  const filters = [`servicio = "${servicioId}"`]
  if (periodo) filters.push(`periodo = "${periodo}"`)
  return pb.collection('costos_servicio').getFullList<CostoItem>({
    filter: filters.join(' && '),
    sort:   'tipo,concepto',
    requestKey: `costos-${servicioId}-${periodo ?? 'all'}`,
  })
}

export function createCostoItem(data: Partial<CostoItem>) {
  return pb.collection('costos_servicio').create<CostoItem>(data)
}

export function updateCostoItem(id: string, data: Partial<CostoItem>) {
  return pb.collection('costos_servicio').update<CostoItem>(id, data)
}

export function deleteCostoItem(id: string) {
  return pb.collection('costos_servicio').delete(id)
}
