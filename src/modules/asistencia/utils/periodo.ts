// Fase 9 — el período de presentismo real de Servyar NO es mes calendario:
// corre del día 26 del mes anterior al día 25 del mes en curso (planilla real
// recibida en docs/, ver docs/plan-requerimientos-16-7.md Fase 9). El "mes
// etiqueta" que da nombre a un período es el mes en el que cae su día 25
// (ej. la planilla "JULIO 2026" cubre 26/06 → 25/07).

export const DIA_CORTE_PERIODO = 26

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export interface RangoPeriodo {
  desde: string // YYYY-MM-DD — día 26 del mes anterior
  hasta: string // YYYY-MM-DD — día 25 del mes en curso
}

/** mesEtiqueta: "YYYY-MM" del mes que da nombre al período (el que contiene el día 25). */
export function rangoPeriodo(mesEtiqueta: string): RangoPeriodo {
  const [yearStr, monthStr] = mesEtiqueta.split('-')
  const year  = Number(yearStr)
  const month = Number(monthStr) // 1-12

  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear  = month === 1 ? year - 1 : year

  return {
    desde: `${prevYear}-${pad(prevMonth)}-${pad(DIA_CORTE_PERIODO)}`,
    hasta: `${year}-${pad(month)}-25`,
  }
}

/**
 * Todas las fechas del período, día por día — usa aritmética nativa de Date
 * (no asume 30/31 días) para cruzar correctamente el límite entre el mes
 * anterior (variable: 28 a 31 días) y el mes en curso.
 */
export function diasDelPeriodo(mesEtiqueta: string): string[] {
  const { desde, hasta } = rangoPeriodo(mesEtiqueta)
  const dias: string[] = []
  const cursor = new Date(`${desde}T12:00:00`)
  const fin    = new Date(`${hasta}T12:00:00`)
  while (cursor <= fin) {
    dias.push(cursor.toISOString().slice(0, 10))
    cursor.setDate(cursor.getDate() + 1)
  }
  return dias
}

/** A qué "mes etiqueta" de período pertenece una fecha puntual (ej. para ubicar "hoy"). */
export function mesEtiquetaDe(fecha: string): string {
  const [yearStr, monthStr, dayStr] = fecha.split('-')
  let year  = Number(yearStr)
  let month = Number(monthStr)
  const day = Number(dayStr)

  if (day >= DIA_CORTE_PERIODO) {
    month += 1
    if (month > 12) { month = 1; year += 1 }
  }
  return `${year}-${pad(month)}`
}

/** Etiqueta legible del período, ej. "julio 2026". */
export function periodoLabel(mesEtiqueta: string): string {
  const [year, month] = mesEtiqueta.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

/** mesEtiqueta anterior/siguiente, para navegar entre períodos. */
export function periodoAdyacente(mesEtiqueta: string, delta: 1 | -1): string {
  const [yearStr, monthStr] = mesEtiqueta.split('-')
  let year  = Number(yearStr)
  let month = Number(monthStr) + delta
  if (month > 12) { month = 1;  year += 1 }
  if (month < 1)  { month = 12; year -= 1 }
  return `${year}-${pad(month)}`
}
