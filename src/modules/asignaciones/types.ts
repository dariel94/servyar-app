import type { RecordModel } from 'pocketbase'
import type { Servicio } from '../servicios/types'

export type TurnoAsignacion = 'mañana' | 'tarde' | 'noche' | 'completo'

// Kept for backwards compatibility — Servicio ya incluye expand?.localizacion
export type AsignacionServicioExpand = Servicio

export interface Asignacion extends RecordModel {
  empleado: string
  servicio: string
  turno: TurnoAsignacion
  fecha_desde: string
  fecha_hasta: string
  activa: boolean
  observaciones: string
  expand?: { servicio?: Servicio }
}

export interface NuevaAsignacion {
  empleado: string
  servicio: string
  turno: TurnoAsignacion
  fecha_desde: string
  fecha_hasta?: string
  activa: boolean
  observaciones?: string
}
