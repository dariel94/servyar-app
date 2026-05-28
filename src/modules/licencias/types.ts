import type { RecordModel } from 'pocketbase'

export type TipoLicencia =
  // Licencias médicas
  | 'enfermedad'
  | 'medico_laboral'
  | 'art'
  // Licencias personales / legales
  | 'vacaciones'
  | 'matrimonio'
  | 'maternidad'
  | 'paternidad'
  | 'fallecimiento_familiar'
  | 'cuidado_familiar'
  | 'tramites_personales'
  | 'estudio'
  | 'sin_goce'
  | 'personal'
  // Disciplinario
  | 'ausencia_injustificada'
  | 'suspension'
  // Otro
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
