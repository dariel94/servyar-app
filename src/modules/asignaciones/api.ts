import { pb } from '../../lib/pocketbase'
import type { Asignacion, NuevaAsignacion } from './types'

export function getAsignacionesByServicio(servicioId: string) {
  return pb.collection('asignaciones').getFullList<Asignacion>({
    filter: `servicio = '${servicioId}'`,
    sort: '-activa,-created',
  })
}

export function createAsignacion(data: NuevaAsignacion) {
  return pb.collection('asignaciones').create<Asignacion>(data)
}

export function updateAsignacion(id: string, data: Partial<Asignacion>) {
  return pb.collection('asignaciones').update<Asignacion>(id, data)
}

export function deleteAsignacion(id: string) {
  return pb.collection('asignaciones').delete(id)
}

export function getAllAsignacionesActivas() {
  return pb.collection('asignaciones').getFullList<Asignacion>({
    filter: 'activa = true',
    fields: 'id,empleado,servicio',
  })
}
