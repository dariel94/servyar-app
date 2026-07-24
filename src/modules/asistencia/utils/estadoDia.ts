import type { Asistencia } from '../types'
import type { Turno, HorarioDia } from '../../turnos/types'
import { horarioEsperadoDia, umbralesDia } from '../../turnos/utils'
import { GEO_METROS } from '../constants'

// Lógica de "estado de un día" (presente/ausente/tarde/etc.), extraída de
// AsistenciaEmpleadoTab.tsx en Fase 9 para reusarla también en el tablero de
// asistencia por servicio (TableroServicioTab) y la planilla imprimible —
// antes vivía hardcodeada en un solo componente.

function toMin(fechaHora: string) {
  const d = new Date(fechaHora)
  return d.getHours() * 60 + d.getMinutes()
}

export interface DiaInfo {
  fecha:             string
  tieneTurno:        boolean
  esDiaLaboral:      boolean   // el horario configurado incluye este día de semana
  esFeriado:         boolean   // feriado del servicio — no cuenta como ausente
  horario:           HorarioDia | null
  fichadas:          Asistencia[]
  presente:          boolean
  ausente:           boolean
  tarde:             boolean
  salidaAnticipada:  boolean
  incompleto:        boolean   // entró pero no salió (día laboral pasado)
  geoAlerta:         boolean
  geoMaxMetros:      number
  horasTrabajadas:   number
}

/** Suma horas trabajadas de un día, emparejando entradas con salidas en orden. */
export function calcHorasDia(fichadas: Asistencia[]): number {
  const entradas = fichadas
    .filter(f => f.tipo === 'entrada')
    .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))
  const salidas = fichadas
    .filter(f => f.tipo === 'salida')
    .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))

  let totalMs = 0
  const pairs = Math.min(entradas.length, salidas.length)
  for (let i = 0; i < pairs; i++) {
    const e = new Date(entradas[i].fecha_hora).getTime()
    const s = new Date(salidas[i].fecha_hora).getTime()
    if (s > e) totalMs += s - e
  }
  return Math.round((totalMs / 3_600_000) * 10) / 10  // horas con 1 decimal
}

export function analizarDia(
  fecha:         string,
  todasFichadas: Asistencia[],
  turnos:        Turno[],
  hoy:           string,
  feriados:      Set<string> = new Set(),
): DiaInfo {
  const esHoy    = fecha === hoy
  const esFuturo = fecha > hoy
  const esFeriado = feriados.has(fecha)

  const fDelDia = todasFichadas.filter(f => f.fecha_hora.slice(0, 10) === fecha)

  // ¿Tenía turno activo en esa fecha?
  const turnoDelDia = turnos.filter(a => {
    const desde = a.fecha_desde?.slice(0, 10) ?? ''
    const hasta = a.fecha_hasta?.slice(0, 10) ?? ''
    return desde && fecha >= desde && (!hasta || fecha <= hasta)
  })
  const tieneTurno = turnoDelDia.length > 0
  const horario     = turnoDelDia[0] ? horarioEsperadoDia(turnoDelDia[0], fecha) : null
  const esDiaLaboral = horario !== null

  const entradas = fDelDia.filter(f => f.tipo === 'entrada').sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))
  const salidas  = fDelDia.filter(f => f.tipo === 'salida').sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora))

  const presente = entradas.length > 0
  const ausente  = esDiaLaboral && !esFeriado && !presente && !esFuturo

  const primeraEntrada = entradas[0]
  const ultimaSalida   = salidas.at(-1)

  const umbrales = horario ? umbralesDia(horario) : null

  const tarde = presente && !!primeraEntrada && !!umbrales && toMin(primeraEntrada.fecha_hora) > umbrales.entradaLimiteMin

  const salidaAnticipada = !!ultimaSalida && !!umbrales && toMin(ultimaSalida.fecha_hora) < umbrales.salidaLimiteMin

  // Incompleto: entró pero no registró salida, y el día ya pasó (no hoy)
  const incompleto = presente && salidas.length === 0 && !esHoy && !esFuturo

  const maxDist   = Math.max(0, ...fDelDia.map(f => f.distancia_metros ?? 0))
  const geoAlerta = maxDist > GEO_METROS

  return {
    fecha, tieneTurno, esDiaLaboral, esFeriado, horario, fichadas: fDelDia,
    presente, ausente, tarde, salidaAnticipada, incompleto, geoAlerta,
    geoMaxMetros: maxDist, horasTrabajadas: calcHorasDia(fDelDia),
  }
}

export type TonoDia = 'ok' | 'alerta' | 'ausente' | 'neutro'

/** Tono resumen de un día — base del código de color 🟢/🟡/🔴 del tablero (Fase 9). */
export function tonoDia(dia: DiaInfo): TonoDia {
  if (!dia.esDiaLaboral || dia.esFeriado) return 'neutro'
  if (dia.ausente) return 'ausente'
  if (dia.geoAlerta || dia.tarde || dia.incompleto) return 'alerta'
  return 'ok'
}

/** Texto corto para la celda del tablero/planilla: horas trabajadas, "A" (ausente) o "F" (feriado). */
export function codigoDia(dia: DiaInfo): string {
  if (!dia.esDiaLaboral && !dia.presente) return ''
  if (dia.esFeriado && !dia.presente) return 'F'
  if (dia.ausente) return 'A'
  if (dia.horasTrabajadas > 0) return String(dia.horasTrabajadas)
  return dia.presente ? '—' : ''
}
