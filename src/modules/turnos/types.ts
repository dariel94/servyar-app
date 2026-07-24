import type { RecordModel } from 'pocketbase'
import type { Servicio } from '../servicios/types'

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo'

export interface HorarioDia {
  entrada: string // "HH:MM"
  salida: string  // "HH:MM"
}

// Un día ausente del objeto = el empleado no trabaja ese día de semana en este turno
export type HorarioSemana = Partial<Record<DiaSemana, HorarioDia>>

export interface Turno extends RecordModel {
  empleado: string
  servicio: string
  horario_json: HorarioSemana
  fecha_desde: string
  fecha_hasta: string
  activa: boolean
  observaciones: string
  expand?: { servicio?: Servicio }
}

export interface NuevoTurno {
  empleado: string
  servicio: string
  horario_json: HorarioSemana
  fecha_desde: string
  fecha_hasta?: string
  activa: boolean
  observaciones?: string
}
