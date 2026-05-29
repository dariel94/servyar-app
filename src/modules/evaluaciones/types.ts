import type { RecordModel } from 'pocketbase'

export type EstadoEvaluacion = 'borrador' | 'completada'

export interface Evaluacion extends RecordModel {
  empleado:       string
  fecha:          string
  periodo:        string   // ej: "Mayo 2026", "Q2 2026"
  evaluador:      string
  puntualidad:    number   // 1–5
  presentacion:   number
  rendimiento:    number
  actitud:        number
  trabajo_equipo: number
  puntaje_total:  number   // promedio calculado
  observaciones:  string
  estado:         EstadoEvaluacion
}

export const CATEGORIAS: { key: keyof Pick<Evaluacion, 'puntualidad' | 'presentacion' | 'rendimiento' | 'actitud' | 'trabajo_equipo'>; label: string }[] = [
  { key: 'puntualidad',    label: 'Puntualidad'      },
  { key: 'presentacion',   label: 'Presentación'     },
  { key: 'rendimiento',    label: 'Rendimiento'       },
  { key: 'actitud',        label: 'Actitud'           },
  { key: 'trabajo_equipo', label: 'Trabajo en equipo' },
]
