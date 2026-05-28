import type { RecordModel } from 'pocketbase'

export type EstadoEmpleado = 'activo' | 'inactivo' | 'suspendido'

export type TipoDocumento =
  | 'dni'
  | 'cuil'
  | 'cert_salud'
  | 'cert_antecedentes'
  | 'contrato'
  | 'cv'
  | 'alta_temprana_arca'
  | 'preocupacional'
  | 'otro'

export type EstadoCivil = 'soltero' | 'casado' | 'divorciado' | 'viudo' | 'conviviente'
export type Jornada = 'completa' | 'media_jornada' | 'part_time'

export interface Empleado extends RecordModel {
  // Vínculo con cuenta de acceso
  usuario?: string
  // Identificación
  legajo_num: string
  nombre: string
  apellido: string
  dni: string
  cuil: string
  // Datos personales
  fecha_nacimiento: string
  nacionalidad: string
  estado_civil: EstadoCivil
  domicilio: string
  // Contacto
  telefono: string
  email: string
  // Situación laboral
  fecha_ingreso: string
  puesto: string
  categoria: string
  jornada: Jornada
  obra_social: string
  estado: EstadoEmpleado
  // Preocupacional
  fecha_vencimiento_preocupacional: string
  // Baja
  fecha_baja: string
  motivo_baja: string
  // Legajo (notas internas)
  observaciones: string
  antecedentes: string
  referencias: string
  // Foto
  foto: string
}

export interface Documento extends RecordModel {
  empleado: string
  tipo: TipoDocumento
  archivo: string
  fecha_vencimiento: string | null
  estado: 'vigente' | 'vencido' | 'pendiente'
  expand?: { empleado: Empleado }
}
