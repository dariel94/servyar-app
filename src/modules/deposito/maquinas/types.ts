import type { RecordModel } from 'pocketbase'
import type { Servicio } from '../../servicios/types'

export type EstadoMaquina = 'operativa' | 'en_reparacion' | 'baja'

export interface Maquina extends RecordModel {
  nombre:                    string
  tipo:                      string
  numero_serie:              string
  estado:                    EstadoMaquina
  ultimo_servicio:           string   // ID del servicio
  ultimo_servicio_nombre:    string   // desnormalizado
  servicio_actual?:          string   // relación real; reemplaza progresivamente ultimo_servicio
  fecha_ultimo_mantenimiento: string
  observaciones:             string
  foto:                      string
  expand?: {
    servicio_actual?: Servicio
  }
}

export type ResultadoMantenimiento = 'resuelto' | 'en_espera_repuesto' | 'derivado' | 'preventivo'
export type TipoMantenimiento = 'mantenimiento' | 'traslado'

export interface Mantenimiento extends RecordModel {
  maquina:       string
  tipo:          TipoMantenimiento | string
  servicio:      string   // id opcional — a qué servicio se trasladó (tipo = traslado)
  fecha:         string
  descripcion:   string
  tecnico:       string
  costo:         number
  resultado:     ResultadoMantenimiento | string
  observaciones: string
  expand?: {
    servicio?: Servicio
  }
}

export interface NuevoMantenimiento {
  maquina:       string
  tipo:          TipoMantenimiento | string
  servicio?:     string
  fecha:         string
  descripcion:   string
  tecnico?:      string
  costo?:        number
  resultado?:    string
  observaciones?: string
}
