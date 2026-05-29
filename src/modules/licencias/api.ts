import { pb } from '../../lib/pocketbase'
import type { Licencia } from './types'
import type { Empleado } from '../personal/types'

export type LicenciaConEmpleado = Licencia & { expand?: { empleado?: Empleado } }

export function getLicenciasByEmpleado(empleadoId: string) {
  return pb.collection('licencias').getFullList<Licencia>({
    filter: `empleado = '${empleadoId}'`,
    sort:   '-fecha_desde',
  })
}

export function createLicencia(data: Partial<Licencia>) {
  return pb.collection('licencias').create<Licencia>(data)
}

export function updateLicencia(id: string, data: Partial<Licencia>) {
  return pb.collection('licencias').update<Licencia>(id, data)
}

export function deleteLicencia(id: string) {
  return pb.collection('licencias').delete(id)
}

export function getAllLicenciasAprobadas() {
  return pb.collection('licencias').getFullList<Licencia>({
    filter: "estado = 'aprobada'",
    fields: 'id,empleado,fecha_desde,fecha_hasta',
  })
}

export function getLicenciasPendientes() {
  return pb.collection('licencias').getFullList<LicenciaConEmpleado>({
    filter: "estado = 'pendiente'",
    expand: 'empleado',
    sort:   '-created',
  })
}
