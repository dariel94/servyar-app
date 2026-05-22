import type { RecordModel } from 'pocketbase'

export type EstadoMaquina = 'operativa' | 'en_reparacion' | 'baja'

export interface Maquina extends RecordModel {
  nombre:                    string
  tipo:                      string
  numero_serie:              string
  estado:                    EstadoMaquina
  ultimo_servicio:           string   // ID del servicio
  ultimo_servicio_nombre:    string   // desnormalizado
  fecha_ultimo_mantenimiento: string
  observaciones:             string
}
