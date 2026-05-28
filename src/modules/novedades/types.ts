import type { RecordModel } from 'pocketbase'

export type TipoNovedad = 'adelanto' | 'embargo' | 'premio' | 'bono' | 'otro'
export type EstadoNovedad = 'activo' | 'completado' | 'cancelado'

export interface Novedad extends RecordModel {
  empleado:       string
  tipo:           TipoNovedad
  monto:          number
  fecha:          string
  cuotas:         number   // 1 = pago único
  cuotas_pagadas: number
  estado:         EstadoNovedad
  observaciones:  string
}
