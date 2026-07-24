import type { RecordModel } from 'pocketbase'
import type { Empleado } from '../personal/types'
import type { Servicio } from '../servicios/types'

export type TipoFichada = 'entrada' | 'salida'

export interface Asistencia extends RecordModel {
  empleado:         string
  tipo:             TipoFichada
  latitud:          number
  longitud:         number
  fecha_hora:       string
  servicio:         string
  distancia_metros: number
  foto:             string
  // Usuario que ficha por otro (ej. Encargado por un empleado a su cargo) — Fase 4
  registrado_por:   string
  expand?: {
    empleado?: Empleado
    servicio?: Servicio
  }
}
