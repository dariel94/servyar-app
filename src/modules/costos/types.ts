import type { RecordModel } from 'pocketbase'

export type TipoCosto =
  | 'personal'
  | 'cargas_sociales'
  | 'materiales'
  | 'equipamiento'
  | 'otros'

export interface CostoItem extends RecordModel {
  servicio:      string
  periodo:       string   // "2026-05" (YYYY-MM)
  tipo:          TipoCosto
  concepto:      string
  monto:         number
  observaciones: string
}

export const TIPO_COSTO_CONFIG: Record<TipoCosto, { label: string; color: string; bg: string; border: string }> = {
  personal:        { label: 'Personal',        color: 'text-blue-700',    bg: 'bg-blue-50',    border: 'border-blue-200'    },
  cargas_sociales: { label: 'Cargas sociales',  color: 'text-violet-700',  bg: 'bg-violet-50',  border: 'border-violet-200'  },
  materiales:      { label: 'Materiales',       color: 'text-amber-700',   bg: 'bg-amber-50',   border: 'border-amber-200'   },
  equipamiento:    { label: 'Equipamiento',     color: 'text-teal-700',    bg: 'bg-teal-50',    border: 'border-teal-100'    },
  otros:           { label: 'Otros',            color: 'text-slate-600',   bg: 'bg-stone-100',  border: 'border-stone-200'   },
}
