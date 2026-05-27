import type { RecordModel } from 'pocketbase'

export type EstadoMaquina = 'operativa' | 'en_reparacion' | 'baja'

export interface Maquina extends RecordModel {
  nombre:                    string
  tipo:                      string
  numero_serie:              string
  estado:                    EstadoMaquina
  ultimo_servicio:           string   // ID del servicio
  ultimo_servicio_nombre:    string   // desnormalizado
  fecha_ultimo_mantenimiento: string
  observaciones:             string
}

export type ResultadoMantenimiento = 'resuelto' | 'en_espera_repuesto' | 'derivado' | 'preventivo'

export interface Mantenimiento extends RecordModel {
  maquina:       string
  fecha:         string
  descripcion:   string
  tecnico:       string
  costo:         number
  resultado:     ResultadoMantenimiento | string
  observaciones: string
}

export interface NuevoMantenimiento {
  maquina:       string
  fecha:         string
  descripcion:   string
  tecnico?:      string
  costo?:        number
  resultado?:    string
  observaciones?: string
}
