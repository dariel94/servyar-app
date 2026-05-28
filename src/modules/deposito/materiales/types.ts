import type { RecordModel } from 'pocketbase'

export interface Material extends RecordModel {
  nombre:          string
  descripcion:     string
  unidad:          string   // litros, kg, unidades, metros…
  pedido_habitual: number
  stock_actual:    number
  stock_minimo:    number
  foto:            string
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
}
