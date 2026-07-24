import type { RecordModel } from 'pocketbase'
import type { Cliente }     from '../clientes/types'
import type { Servicio }    from '../servicios/types'

export type EstadoReclamo   = 'abierto' | 'en_progreso' | 'resuelto' | 'cerrado'
export type PrioridadReclamo = 'baja' | 'media' | 'alta'

export interface Reclamo extends RecordModel {
  cliente:      string
  servicio:     string
  titulo:       string
  descripcion:  string
  estado:       EstadoReclamo
  prioridad:    PrioridadReclamo
  fecha:        string   // "YYYY-MM-DD"
  responsable:  string   // texto libre — no necesariamente un usuario del sistema
  resolucion:   string
  creado_por:   string   // user id
  expand?: {
    cliente?:  Cliente
    servicio?: Servicio
  }
}

export interface NuevoReclamo {
  cliente:      string
  servicio?:    string
  titulo:       string
  descripcion?: string
  estado:       EstadoReclamo
  prioridad:    PrioridadReclamo
  fecha:        string
  responsable?: string
  resolucion?:  string
  creado_por:   string
}
