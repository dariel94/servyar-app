export type TipoAlerta =
  | 'preocupacional_vencida'
  | 'preocupacional_proxima'
  | 'periodo_prueba'
  | 'pedido_pendiente'
  | 'licencia_pendiente'
  | 'stock_bajo'
  | 'ausentismo'

export type SeveridadAlerta = 'critica' | 'advertencia' | 'info'

export interface AlertaEmpleado {
  apellido: string
  nombre:   string
}

export interface Alerta {
  id:          string
  tipo:        TipoAlerta
  severidad:   SeveridadAlerta
  titulo:      string
  descripcion: string
  enlace:      string
  metadata?:   { empleados?: AlertaEmpleado[] }
}
