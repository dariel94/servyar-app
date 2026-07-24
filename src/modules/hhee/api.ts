import { pb } from '../../lib/pocketbase'
import type { EstadoHHEE, HHEE } from './types'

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

export function getHHEEPendientes() {
  return pb.collection('hhee').getFullList<HHEE>({
    filter: "estado = 'pendiente'",
    expand: 'empleado,servicio',
    sort:   '-created',
  })
}

export function cambiarEstadoHHEE(id: string, estado: EstadoHHEE, aprobadoPorId: string) {
  return pb.collection('hhee').update<HHEE>(id, {
    estado,
    aprobado_por:     aprobadoPorId,
    fecha_aprobacion: new Date().toISOString(),
  })
}

/**
 * HHEE aprobadas de varios empleados en un rango de fechas — usado por la
 * sub-tabla "HORAS EXTRAS" de la planilla de presentismo imprimible (Fase 9).
 */
export function getHHEEAprobadasByEmpleados(empleadoIds: string[], fechaDesde: string, fechaHasta: string) {
  if (empleadoIds.length === 0) return Promise.resolve<HHEE[]>([])
  const filtroEmpleados = empleadoIds.map(id => `empleado = "${id}"`).join(' || ')
  return pb.collection('hhee').getFullList<HHEE>({
    filter: `estado = "aprobada" && (${filtroEmpleados}) && fecha >= "${fechaDesde}" && fecha <= "${fechaHasta}"`,
    sort:   'fecha',
    requestKey: null,
  })
}
