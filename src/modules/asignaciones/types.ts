import type { RecordModel } from 'pocketbase'

export type TurnoAsignacion = 'mañana' | 'tarde' | 'noche' | 'completo'

export interface Asignacion extends RecordModel {
  empleado: string
  servicio: string
  turno: TurnoAsignacion
  fecha_desde: string
  fecha_hasta: string
  activa: boolean
  observaciones: string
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
