import type { RecordModel } from 'pocketbase'
import type { Servicio } from '../../servicios/types'

export type EstadoHerramienta = 'disponible' | 'en_uso' | 'en_reparacion' | 'baja'

export interface Herramienta extends RecordModel {
  servicio:     string
  codigo:       string
  nombre:       string
  tipo:         string
  marca_modelo: string
  numero_serie: string
  estado:       EstadoHerramienta
  fecha_alta:   string
  observaciones: string
  foto:         string
  expand?: {
    servicio?: Servicio
  }
}
