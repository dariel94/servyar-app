import { pb } from '../../lib/pocketbase'
import type { HHEE } from './types'

export function getHHEEByEmpleado(empleadoId: string) {
  return pb.collection('hhee').getFullList<HHEE>({
    filter: `empleado = "${empleadoId}"`,
    sort:   '-fecha',
    requestKey: `hhee-${empleadoId}`,
  })
}

export function createHHEE(data: Partial<HHEE>) {
  return pb.collection('hhee').create<HHEE>(data)
}

export function updateHHEE(id: string, data: Partial<HHEE>) {
  return pb.collection('hhee').update<HHEE>(id, data)
}

export function deleteHHEE(id: string) {
  return pb.collection('hhee').delete(id)
}
