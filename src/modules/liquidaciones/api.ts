import { pb }                   from '../../lib/pocketbase'
import type { Liquidacion, NuevaLiquidacion } from './types'

export function getLiquidacionesByEmpleado(empleadoId: string) {
  return pb.collection('liquidaciones').getFullList<Liquidacion>({
    filter: `empleado = '${empleadoId}'`,
    sort:   '-periodo',
  })
}

export function createLiquidacion(data: NuevaLiquidacion) {
  return pb.collection('liquidaciones').create<Liquidacion>(data)
}

export function updateLiquidacion(id: string, data: Partial<Liquidacion>) {
  return pb.collection('liquidaciones').update<Liquidacion>(id, data)
}

export function deleteLiquidacion(id: string) {
  return pb.collection('liquidaciones').delete(id)
}
