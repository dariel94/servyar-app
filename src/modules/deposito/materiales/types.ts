import type { RecordModel } from 'pocketbase'
import type { Servicio } from '../../servicios/types'

export interface Material extends RecordModel {
  servicio?:       string
  nombre:          string
  descripcion:     string
  unidad:          string   // litros, kg, unidades, metros…
  pedido_habitual: number
  stock_actual:    number
  stock_minimo:    number
  foto:            string
  expand?: {
    servicio?: Servicio
  }
}

export type TipoMovimientoMaterial = 'entrada' | 'consumo' | 'ajuste' | 'devolucion'

export interface MovimientoMaterial extends RecordModel {
  servicio:      string
  material:      string
  tipo:          TipoMovimientoMaterial
  cantidad:      number
  fecha:         string
  motivo:        string
  registrado_por: string
  expand?: {
    material?: Material
    servicio?: Servicio
  }
}

export type EstadoPedido = 'borrador' | 'pendiente' | 'aprobado' | 'rechazado' | 'despachado' | 'entregado'

export interface PedidoItem {
  material_id: string
  nombre:      string
  unidad:      string
  cantidad:    number
}

export interface PedidoMaterial extends RecordModel {
  estado:             EstadoPedido
  items:              PedidoItem[]
  observaciones:      string
  solicitante_nombre: string
  solicitante_id:     string
  fecha_pedido:       string
  servicio:           string   // id opcional
  servicio_nombre:    string   // desnormalizado
  foto:               string   // comprobante — obligatorio en el frontend (Fase 7)
  costo_total:        number   // editable en la aprobación — visible solo con permiso de costos (Fase 7)
}
