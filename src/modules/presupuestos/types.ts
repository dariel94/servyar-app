import type { RecordModel } from 'pocketbase'

export type EstadoPresupuesto = 'borrador' | 'enviado' | 'aprobado' | 'rechazado' | 'vencido'

export interface ItemPresupuesto {
  concepto:        string
  descripcion:     string
  cantidad:        number
  unidad:          string
  precio_unitario: number
  monto:           number
}

export interface Presupuesto extends RecordModel {
  cliente:        string
  nombre:         string
  fecha:          string
  fecha_validez:  string
  estado:         EstadoPresupuesto
  items:          ItemPresupuesto[]
  monto_total:    number
  observaciones:  string
  notas_internas: string
  expand?: {
    cliente?: { id: string; razon_social: string; nombre_fantasia: string }
  }
}
