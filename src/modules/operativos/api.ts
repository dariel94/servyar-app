import { pb } from '../../lib/pocketbase'
import type { Operativo, AsignacionOperativo } from './types'

export function getOperativos() {
  return pb.collection('operativos').getFullList<Operativo>({
    sort:       '-fecha_inicio',
    expand:     'cliente,servicio',
    requestKey: 'operativos-list',
  })
}

export function getOperativo(id: string) {
  return pb.collection('operativos').getOne<Operativo>(id, {
    expand: 'cliente,servicio',
  })
}

export function createOperativo(data: Partial<Operativo>) {
  return pb.collection('operativos').create<Operativo>(data)
}

export function updateOperativo(id: string, data: Partial<Operativo>) {
  return pb.collection('operativos').update<Operativo>(id, data)
}

export function deleteOperativo(id: string) {
  return pb.collection('operativos').delete(id)
}

// ── Asignaciones ──────────────────────────────────────────────────────────────

export function getAsignacionesOperativo(operativoId: string) {
  return pb.collection('asignaciones_operativo').getFullList<AsignacionOperativo>({
    filter:     `operativo = "${operativoId}"`,
    expand:     'empleado',
    requestKey: `asig-op-${operativoId}`,
  })
}

export function createAsignacionOperativo(data: Partial<AsignacionOperativo>) {
  return pb.collection('asignaciones_operativo').create<AsignacionOperativo>(data)
}

export function updateAsignacionOperativo(id: string, data: Partial<AsignacionOperativo>) {
  return pb.collection('asignaciones_operativo').update<AsignacionOperativo>(id, data)
}

export function deleteAsignacionOperativo(id: string) {
  return pb.collection('asignaciones_operativo').delete(id)
}
