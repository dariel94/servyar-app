import { pb } from '../../lib/pocketbase'
import type { Novedad } from './types'

export function getNovedadesByEmpleado(empleadoId: string) {
  return pb.collection('novedades').getFullList<Novedad>({
    filter: `empleado = "${empleadoId}"`,
    sort:   '-fecha',
    requestKey: `novedades-${empleadoId}`,
  })
}

export function createNovedad(data: Partial<Novedad>) {
  return pb.collection('novedades').create<Novedad>(data)
}

export function updateNovedad(id: string, data: Partial<Novedad>) {
  return pb.collection('novedades').update<Novedad>(id, data)
}

export function deleteNovedad(id: string) {
  return pb.collection('novedades').delete(id)
}
