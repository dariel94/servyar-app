import type { RecordModel } from 'pocketbase'

export type TipoLicencia =
  | 'vacaciones'
  | 'enfermedad'
  | 'maternidad'
  | 'paternidad'
  | 'estudio'
  | 'sin_goce'
  | 'personal'
  | 'otro'

export type EstadoLicencia = 'pendiente' | 'aprobada' | 'rechazada'

export interface Licencia extends RecordModel {
  empleado:      string
  tipo:          TipoLicencia
  fecha_desde:   string
  fecha_hasta:   string
  estado:        EstadoLicencia
  observaciones: string
}
