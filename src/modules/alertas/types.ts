export type TipoAlerta =
  | 'preocupacional_vencida'
  | 'preocupacional_proxima'
  | 'periodo_prueba'
  | 'pedido_pendiente'
  | 'licencia_pendiente'
  | 'hhee_pendiente'
  | 'stock_bajo'
  | 'ausentismo'
  | 'geo_incorrecta'
  | 'horario_incumplido'
  | 'uniforme_renovacion'
  | 'uniforme_estacional'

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
