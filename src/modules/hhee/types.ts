import type { RecordModel } from 'pocketbase'
import type { Empleado } from '../personal/types'
import type { Servicio } from '../servicios/types'

/** Parte A 50%: días hábiles · Parte A 100%: feriados y domingos · Parte B: no remunerativa */
export type TipoHHEE = 'parte_a_50' | 'parte_a_100' | 'parte_b'

/** Fase 8: de registro retrospectivo directo a solicitud con flujo de estados */
export type EstadoHHEE = 'pendiente' | 'aprobada' | 'rechazada'

export interface HHEE extends RecordModel {
  empleado:         string
  fecha:            string
  tipo:             TipoHHEE
  horas:            number
  monto:            number   // monto total calculado o ingresado manualmente
  estado:           EstadoHHEE
  servicio:         string   // opcional
  creado_por:       string
  aprobado_por:     string   // opcional, se completa al aprobar/rechazar
  fecha_aprobacion: string   // opcional
  observaciones:    string
  expand?: { empleado?: Empleado; servicio?: Servicio }
}
