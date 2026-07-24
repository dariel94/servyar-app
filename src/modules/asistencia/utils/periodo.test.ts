import { describe, it, expect } from 'vitest'
import {
  DIA_CORTE_PERIODO,
  rangoPeriodo,
  diasDelPeriodo,
  mesEtiquetaDe,
  periodoLabel,
  periodoAdyacente,
} from './periodo'

describe('DIA_CORTE_PERIODO', () => {
  it('es el día 26', () => {
    expect(DIA_CORTE_PERIODO).toBe(26)
  })
})

describe('rangoPeriodo', () => {
  it('julio 2026 (mes de 31 días) va del 26/06 al 25/07', () => {
    expect(rangoPeriodo('2026-07')).toEqual({ desde: '2026-06-26', hasta: '2026-07-25' })
  })

  it('febrero 2026 (mes de 28 días) va del 26/01 al 25/02', () => {
    expect(rangoPeriodo('2026-02')).toEqual({ desde: '2026-01-26', hasta: '2026-02-25' })
  })

  it('abril 2026 (mes de 30 días) va del 26/03 al 25/04', () => {
    expect(rangoPeriodo('2026-04')).toEqual({ desde: '2026-03-26', hasta: '2026-04-25' })
  })

  it('enero cruza el año — el mes anterior es diciembre del año previo', () => {
    expect(rangoPeriodo('2026-01')).toEqual({ desde: '2025-12-26', hasta: '2026-01-25' })
  })

  it('febrero en año bisiesto también va del 26/01 al 25/02 (no llega a tocar el 29)', () => {
    expect(rangoPeriodo('2028-02')).toEqual({ desde: '2028-01-26', hasta: '2028-02-25' })
  })
})

describe('diasDelPeriodo', () => {
  it('julio 2026: 5 días de junio + 25 de julio = 30 días', () => {
    const dias = diasDelPeriodo('2026-07')
    expect(dias.length).toBe(30)
    expect(dias[0]).toBe('2026-06-26')
    expect(dias.at(-1)).toBe('2026-07-25')
  })

  it('febrero 2026: 6 días de enero + 25 de febrero = 31 días', () => {
    const dias = diasDelPeriodo('2026-02')
    expect(dias.length).toBe(31)
    expect(dias[0]).toBe('2026-01-26')
    expect(dias.at(-1)).toBe('2026-02-25')
  })

  it('no repite ni salta fechas al cruzar el límite de mes', () => {
    const dias = diasDelPeriodo('2026-04')
    for (let i = 1; i < dias.length; i++) {
      const prev = new Date(`${dias[i - 1]}T12:00:00`)
      const curr = new Date(`${dias[i]}T12:00:00`)
      expect(curr.getTime() - prev.getTime()).toBe(24 * 60 * 60 * 1000)
    }
  })
})

describe('mesEtiquetaDe', () => {
  it('un día antes del corte pertenece al período del mes actual', () => {
    expect(mesEtiquetaDe('2026-07-25')).toBe('2026-07')
  })

  it('el día de corte ya pertenece al período del mes siguiente', () => {
    expect(mesEtiquetaDe('2026-06-26')).toBe('2026-07')
  })

  it('cruza el año correctamente', () => {
    expect(mesEtiquetaDe('2026-12-26')).toBe('2027-01')
    expect(mesEtiquetaDe('2026-12-25')).toBe('2026-12')
  })
})

describe('periodoLabel', () => {
  it('formatea el mes etiqueta en español', () => {
    expect(periodoLabel('2026-07')).toBe('julio de 2026')
  })
})

describe('periodoAdyacente', () => {
  it('avanza un mes', () => {
    expect(periodoAdyacente('2026-07', 1)).toBe('2026-08')
  })
  it('retrocede un mes', () => {
    expect(periodoAdyacente('2026-07', -1)).toBe('2026-06')
  })
  it('avanza cruzando el año', () => {
    expect(periodoAdyacente('2026-12', 1)).toBe('2027-01')
  })
  it('retrocede cruzando el año', () => {
    expect(periodoAdyacente('2026-01', -1)).toBe('2025-12')
  })
})
