import type { RecordModel } from 'pocketbase'

export type TipoUniforme    = 'camisa' | 'pantalon' | 'zapatos' | 'guantes' | 'casco' | 'chaleco' | 'overall' | 'otro'
export type EstadoUniforme  = 'bueno' | 'regular' | 'deteriorado' | 'devuelto'

export interface Uniforme extends RecordModel {
  empleado:        string
  tipo:            TipoUniforme
  talle:           string
  estado:          EstadoUniforme
  fecha_entrega:   string
  fecha_devolucion: string
  observaciones:   string
}
