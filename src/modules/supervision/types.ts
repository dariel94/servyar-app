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
  reclamo:       string   // reclamo asociado (opcional — Fase 6)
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
  reclamo?:      string
}
