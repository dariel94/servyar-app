import { describe, it, expect } from 'vitest'
import {
  diaSemanaDeFecha,
  horarioEsperadoDia,
  umbralesDia,
  resumenHorario,
  PRESET_FULL_TIME,
  PRESET_PART_TIME,
} from './utils'

describe('diaSemanaDeFecha', () => {
  it('mapea fechas conocidas al día de semana correcto', () => {
    // 2026-07-20 es lunes, 2026-07-25 es sábado, 2026-07-26 es domingo
    expect(diaSemanaDeFecha('2026-07-20')).toBe('lunes')
    expect(diaSemanaDeFecha('2026-07-21')).toBe('martes')
    expect(diaSemanaDeFecha('2026-07-25')).toBe('sabado')
    expect(diaSemanaDeFecha('2026-07-26')).toBe('domingo')
  })
})

describe('horarioEsperadoDia', () => {
  it('devuelve el horario configurado para un día laboral', () => {
    const turno = { horario_json: PRESET_FULL_TIME }
    expect(horarioEsperadoDia(turno, '2026-07-20')).toEqual({ entrada: '09:00', salida: '17:00' })
  })

  it('devuelve null para un día no incluido en el horario (ej. sábado con preset L-V)', () => {
    const turno = { horario_json: PRESET_FULL_TIME }
    expect(horarioEsperadoDia(turno, '2026-07-25')).toBeNull()
  })

  it('devuelve null si no hay horario_json', () => {
    const turno = { horario_json: {} }
    expect(horarioEsperadoDia(turno, '2026-07-20')).toBeNull()
  })
})

describe('umbralesDia', () => {
  it('aplica 15 minutos de gracia sobre la entrada y la salida', () => {
    const u = umbralesDia({ entrada: '09:00', salida: '17:00' })
    expect(u.entradaLimiteMin).toBe(9 * 60 + 15)
    expect(u.salidaLimiteMin).toBe(17 * 60 - 15)
  })
})

describe('resumenHorario', () => {
  it('resume un horario full time uniforme de lunes a viernes como "L-V"', () => {
    expect(resumenHorario(PRESET_FULL_TIME)).toBe('L-V 09:00-17:00')
  })

  it('resume un horario part time uniforme de lunes a viernes como "L-V"', () => {
    expect(resumenHorario(PRESET_PART_TIME)).toBe('L-V 09:00-13:00')
  })

  it('marca como "combinado" un horario con distintos horarios por día', () => {
    const combinado = {
      lunes: { entrada: '09:00', salida: '17:00' },
      martes: { entrada: '09:00', salida: '17:00' },
      sabado: { entrada: '09:00', salida: '13:00' },
    }
    expect(resumenHorario(combinado)).toBe('3 días (combinado)')
  })

  it('devuelve "Sin horario" cuando no hay días configurados', () => {
    expect(resumenHorario({})).toBe('Sin horario')
    expect(resumenHorario(undefined)).toBe('Sin horario')
  })
})
