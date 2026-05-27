import type { RecordModel } from 'pocketbase'
import type { Empleado }    from '../personal/types'

export type EstadoLiquidacion = 'borrador' | 'confirmada' | 'pagada'

export interface Concepto {
  nombre: string
  tipo:   'haber' | 'descuento'
  monto:  number
}

export interface Liquidacion extends RecordModel {
  empleado:         string
  periodo:          string      // "YYYY-MM-01"
  estado:           EstadoLiquidacion
  // snapshot de presentismo al momento de crear la planilla
  dias_laborables:  number
  dias_presentes:   number
  horas_trabajadas: number
  // conceptos: haberes y descuentos
  conceptos:        Concepto[]
  observaciones:    string
  expand?: { empleado?: Empleado }
}

export interface NuevaLiquidacion {
  empleado:         string
  periodo:          string
  estado:           EstadoLiquidacion
  dias_laborables:  number
  dias_presentes:   number
  horas_trabajadas: number
  conceptos:        Concepto[]
  observaciones?:   string
}

// ── Helpers de cálculo ────────────────────────────────────────────────────────

export function totalHaberes(conceptos: Concepto[]): number {
  return conceptos.filter(c => c.tipo === 'haber').reduce((s, c) => s + c.monto, 0)
}

export function totalDescuentos(conceptos: Concepto[]): number {
  return conceptos.filter(c => c.tipo === 'descuento').reduce((s, c) => s + c.monto, 0)
}

export function totalNeto(conceptos: Concepto[]): number {
  return totalHaberes(conceptos) - totalDescuentos(conceptos)
}

export function formatPeso(n: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 0,
  }).format(n)
}

export function periodoLabel(periodo: string): string {
  return new Date(periodo + 'T12:00:00').toLocaleDateString('es-AR', {
    month: 'long', year: 'numeric',
  })
}
