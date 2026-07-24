import type { Turno, DiaSemana, HorarioDia, HorarioSemana } from './types'

// Orden de días para UI (semana laboral primero) y mapa de índice de JS Date.getDay() (0 = domingo)
export const DIAS_ORDEN: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
const DIAS_POR_GETDAY: DiaSemana[] = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']

export const DIA_LABEL: Record<DiaSemana, string> = {
  lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves',
  viernes: 'Viernes', sabado: 'Sábado', domingo: 'Domingo',
}

// Minutos de tolerancia antes de marcar tardanza / salida anticipada
const GRACIA_MIN = 15

// Presets pedidos por el cliente ("5x8hs / 5x4hs" — ver planilla real en docs/)
export const PRESET_FULL_TIME: HorarioSemana = {
  lunes: { entrada: '09:00', salida: '17:00' },
  martes: { entrada: '09:00', salida: '17:00' },
  miercoles: { entrada: '09:00', salida: '17:00' },
  jueves: { entrada: '09:00', salida: '17:00' },
  viernes: { entrada: '09:00', salida: '17:00' },
}

export const PRESET_PART_TIME: HorarioSemana = {
  lunes: { entrada: '09:00', salida: '13:00' },
  martes: { entrada: '09:00', salida: '13:00' },
  miercoles: { entrada: '09:00', salida: '13:00' },
  jueves: { entrada: '09:00', salida: '13:00' },
  viernes: { entrada: '09:00', salida: '13:00' },
}

export function diaSemanaDeFecha(fecha: string): DiaSemana {
  return DIAS_POR_GETDAY[new Date(`${fecha}T00:00:00`).getDay()]
}

function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

// Horario esperado para un turno en una fecha puntual, o null si ese día
// de semana no está en el horario configurado (no laboral para ese turno)
export function horarioEsperadoDia(
  turno: Pick<Turno, 'horario_json'>,
  fecha: string,
): HorarioDia | null {
  return turno.horario_json?.[diaSemanaDeFecha(fecha)] ?? null
}

export interface UmbralesDia {
  entradaLimiteMin: number
  salidaLimiteMin: number
}

export function umbralesDia(horario: HorarioDia): UmbralesDia {
  return {
    entradaLimiteMin: horaAMinutos(horario.entrada) + GRACIA_MIN,
    salidaLimiteMin: horaAMinutos(horario.salida) - GRACIA_MIN,
  }
}

function horariosIguales(a: HorarioDia, b: HorarioDia): boolean {
  return a.entrada === b.entrada && a.salida === b.salida
}

// Texto corto para mostrar en badges/listas, ej. "L-V 09:00-17:00" o "3 días (combinado)"
export function resumenHorario(horario: HorarioSemana | null | undefined): string {
  const dias = DIAS_ORDEN.filter(d => horario?.[d])
  if (dias.length === 0) return 'Sin horario'

  const primero = horario![dias[0]]!
  const mismoHorarioTodosLosDias = dias.every(d => horariosIguales(horario![d]!, primero))
  if (!mismoHorarioTodosLosDias) return `${dias.length} días (combinado)`

  const esLunesAViernes = dias.length === 5 && dias.every((d, i) => d === DIAS_ORDEN[i])
  const rango = esLunesAViernes ? 'L-V' : dias.map(d => DIA_LABEL[d][0]).join('')
  return `${rango} ${primero.entrada}-${primero.salida}`
}
