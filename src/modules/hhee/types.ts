import type { RecordModel } from 'pocketbase'

/** Parte A 50%: días hábiles · Parte A 100%: feriados y domingos · Parte B: no remunerativa */
export type TipoHHEE = 'parte_a_50' | 'parte_a_100' | 'parte_b'

export interface HHEE extends RecordModel {
  empleado:      string
  fecha:         string
  tipo:          TipoHHEE
  horas:         number
  monto:         number   // monto total calculado o ingresado manualmente
  observaciones: string
}
