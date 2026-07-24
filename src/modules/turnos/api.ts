import { pb } from '../../lib/pocketbase'
import type { Turno, NuevoTurno } from './types'

export function getTurnosByServicio(servicioId: string) {
  return pb.collection('turnos').getFullList<Turno>({
    filter: `servicio = '${servicioId}'`,
    sort: '-activa,-created',
  })
}

export function createTurno(data: NuevoTurno) {
  return pb.collection('turnos').create<Turno>(data)
}

export function updateTurno(id: string, data: Partial<Turno>) {
  return pb.collection('turnos').update<Turno>(id, data)
}

export function deleteTurno(id: string) {
  return pb.collection('turnos').delete(id)
}

export function getAllTurnosActivos() {
  return pb.collection('turnos').getFullList<Turno>({
    filter: 'activa = true',
    fields: 'id,empleado,servicio',
  })
}

// Igual que getAllTurnosActivos pero incluyendo horario_json y vigencia,
// necesario para calcular tardanza/geo del día en useAlertas (Fase 5).
export function getTurnosActivosConHorario() {
  return pb.collection('turnos').getFullList<Turno>({
    filter: 'activa = true',
    fields: 'id,empleado,servicio,horario_json,fecha_desde,fecha_hasta',
  })
}

export function getTurnosByEmpleado(empleadoId: string) {
  return pb.collection('turnos').getFullList<Turno>({
    filter: `empleado = '${empleadoId}' && activa = true`,
    fields: 'id,empleado,servicio',
  })
}

/**
 * Para el fichaje: devuelve los turnos activos del empleado
 * con el servicio y su localizacion expandidos nativamente.
 */
export function getTurnosFichaje(empleadoId: string): Promise<Turno[]> {
  return pb.collection('turnos').getFullList<Turno>({
    filter:     `empleado = '${empleadoId}' && activa = true`,
    expand:     'servicio,servicio.localizacion',
    requestKey: null,
  })
}

/**
 * Todos los turnos históricos de un empleado (activos e inactivos, con
 * horario_json y vigencia) — usado por el tablero de asistencia (Fase 9)
 * para detectar traslados entre servicios dentro de un período (PASO A /
 * VIENE DE), donde el turno anterior en otro servicio ya puede no estar activo.
 */
export function getTurnosHistoricosByEmpleado(empleadoId: string) {
  return pb.collection('turnos').getFullList<Turno>({
    filter:     `empleado = '${empleadoId}'`,
    sort:       'fecha_desde',
    expand:     'servicio',
    requestKey: null,
  })
}

/** Igual que getTurnosHistoricosByEmpleado pero para varios empleados a la vez (tablero, Fase 9). */
export function getTurnosHistoricosByEmpleados(empleadoIds: string[]) {
  if (empleadoIds.length === 0) return Promise.resolve<Turno[]>([])
  const filtro = empleadoIds.map(id => `empleado = '${id}'`).join(' || ')
  return pb.collection('turnos').getFullList<Turno>({
    filter:     filtro,
    sort:       'fecha_desde',
    expand:     'servicio',
    requestKey: null,
  })
}
