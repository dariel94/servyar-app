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
  expand?: {
    empleado?: Empleado
    servicio?: Servicio
  }
}
