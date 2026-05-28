import type { RecordModel } from 'pocketbase'

export type TipoOperativo   = 'evento' | 'obra' | 'extra' | 'reemplazo'
export type EstadoOperativo = 'planificado' | 'en_curso' | 'finalizado' | 'cancelado'

export interface Operativo extends RecordModel {
  cliente:           string
  servicio:          string
  nombre:            string
  tipo:              TipoOperativo
  fecha_inicio:      string
  fecha_fin:         string
  cantidad_personal: number
  estado:            EstadoOperativo
  monto_cliente:     number
  monto_empleados:   number
  observaciones:     string
  expand?: {
    cliente?: { id: string; razon_social: string; nombre_fantasia: string }
    servicio?: { id: string; nombre: string }
  }
}

export interface AsignacionOperativo extends RecordModel {
  operativo:     string
  empleado:      string
  horas:         number
  monto:         number
  observaciones: string
  expand?: {
    empleado?: { id: string; nombre: string; apellido: string; legajo_num: string }
  }
}
