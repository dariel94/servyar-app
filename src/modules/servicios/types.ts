import type { RecordModel } from 'pocketbase'
import type { Cliente, Localizacion } from '../clientes/types'

export type TipoServicio   = 'una_vez' | 'recurrente'
export type EstadoServicio = 'activo' | 'finalizado' | 'suspendido'

export interface EmpleadoProhibido {
  empleado_id: string
  nombre:      string   // desnormalizado: "Apellido, Nombre"
  motivo:      string
}

export interface Servicio extends RecordModel {
  nombre:               string
  cliente:              string
  localizacion:         string
  nombre_cliente:       string
  nombre_localizacion:  string
  tipo:                 TipoServicio
  estado:               EstadoServicio
  // Dotación
  turnos_vendidos:      number
  cantidad_personal:    number
  personal_manana:      number
  personal_tarde:       number
  personal_noche:       number
  // Fechas
  fecha_inicio:         string
  fecha_fin:            string
  presente_fin_anio:    boolean
  // Equipo
  supervisor:           string   // ID del empleado supervisor
  supervisor_nombre:    string   // desnormalizado
  encargado:            string   // ID del empleado encargado (rol "encargado" — determina qué fichadas gestiona)
  encargado_nombre:     string   // desnormalizado
  // Contacto del sitio (intendente / encargado)
  intendente:           string
  intendente_telefono:  string
  intendente_email:     string
  // Restricciones
  empleados_prohibidos: EmpleadoProhibido[]
  // Notas
  observaciones:        string
  // Expand (cuando se pide expand: 'cliente,localizacion')
  expand?: {
    cliente?:      Cliente
    localizacion?: Localizacion
  }
}
