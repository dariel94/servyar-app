import type { RecordModel } from 'pocketbase'

export interface FeriadoServicio extends RecordModel {
  servicio: string
  fecha: string
  descripcion: string
}

export interface NuevoFeriadoServicio {
  servicio: string
  fecha: string
  descripcion?: string
}
