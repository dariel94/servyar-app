import type { RecordModel } from 'pocketbase'
import type { Servicio }    from '../servicios/types'

export interface EmpleadoPresente {
  id:      string
  nombre:  string
  apellido: string
}

export interface Capacitacion extends RecordModel {
  supervisor:            string
  servicio:               string
  temas:                  string   // uno o varios temas tratados (multilínea)
  lugar:                  string
  fecha:                  string   // "YYYY-MM-DD 00:00:00.000Z"
  empleados_presentes:    EmpleadoPresente[]
  resultado:              string
  observaciones:          string
  capacitador_nombre:     string   // persona externa a Servyar que dictó la capacitación
  capacitador_matricula:  string
  foto:                   string   // comprobante: escaneo/foto de la planilla firmada
  expand?: {
    servicio?: Servicio
  }
}

export interface NuevaCapacitacion {
  supervisor:             string
  servicio?:               string
  temas:                   string
  lugar?:                  string
  fecha:                   string
  empleados_presentes:     EmpleadoPresente[]
  resultado?:              string
  observaciones?:          string
  capacitador_nombre?:     string
  capacitador_matricula?:  string
  foto?:                   File
}
