import type { RecordModel } from 'pocketbase'
import type { Empleado } from '../personal/types'
import type { Servicio } from '../servicios/types'

export type TipoUniforme    = 'camisa' | 'pantalon' | 'zapatos' | 'guantes' | 'casco' | 'chaleco' | 'overall' | 'ambo' | 'otro'
export type EstadoUniforme  = 'nuevo' | 'bueno' | 'regular' | 'deteriorado' | 'devuelto'

export interface Uniforme extends RecordModel {
  empleado:        string
  servicio:        string   // opcional — parametriza la entrega por servicio (Fase 6)
  tipo:            TipoUniforme
  talle:           string
  estado:          EstadoUniforme
  fecha_entrega:   string
  fecha_devolucion: string
  observaciones:   string
  expand?: {
    empleado?: Empleado
    servicio?: Servicio
  }
}
