import type { RecordModel } from 'pocketbase'
import type { Servicio }    from '../servicios/types'

// ── Visita al cliente ─────────────────────────────────────────────────────────

export interface Visita extends RecordModel {
  supervisor:    string   // user id
  servicio:      string   // servicio id (optional)
  observaciones: string
  latitud:       number
  longitud:      number
  fecha_hora:    string   // "YYYY-MM-DD HH:mm:ss"
  foto:          string   // filename (empty = sin foto)
  expand?: {
    servicio?: Servicio
  }
}

export interface NuevaVisita {
  supervisor:    string
  servicio?:     string
  observaciones: string
  latitud:       number
  longitud:      number
  fecha_hora:    string
  foto?:         File
}

// ── Capacitaciones ────────────────────────────────────────────────────────────

export interface EmpleadoPresente {
  id:      string
  nombre:  string
  apellido: string
}

export interface Capacitacion extends RecordModel {
  supervisor:          string
  servicio:            string
  tema:                string
  fecha:               string   // "YYYY-MM-DD 00:00:00.000Z"
  empleados_presentes: EmpleadoPresente[]
  resultado:           string
  observaciones:       string
  expand?: {
    servicio?: Servicio
  }
}

export interface NuevaCapacitacion {
  supervisor:          string
  servicio?:           string
  tema:                string
  fecha:               string
  empleados_presentes: EmpleadoPresente[]
  resultado?:          string
  observaciones?:      string
}
