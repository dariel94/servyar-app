import { pb } from '../../lib/pocketbase'
import type { FeriadoServicio, NuevoFeriadoServicio } from './types'

export function getFeriadosByServicio(servicioId: string) {
  return pb.collection('feriados_servicio').getFullList<FeriadoServicio>({
    filter: `servicio = '${servicioId}'`,
    sort: 'fecha',
  })
}

export function createFeriado(data: NuevoFeriadoServicio) {
  return pb.collection('feriados_servicio').create<FeriadoServicio>(data)
}

export function deleteFeriado(id: string) {
  return pb.collection('feriados_servicio').delete(id)
}
