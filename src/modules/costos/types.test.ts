import { describe, it, expect } from 'vitest'
import { TIPO_COSTO_CONFIG } from './types'
import type { TipoCosto } from './types'

// All TipoCosto values that must be present in the config map
const EXPECTED_TIPOS: TipoCosto[] = [
  'personal',
  'cargas_sociales',
  'materiales',
  'equipamiento',
  'otros',
]

// ── Completeness ──────────────────────────────────────────────────────────────

describe('TIPO_COSTO_CONFIG — completeness', () => {
  it('contains an entry for every TipoCosto value', () => {
    for (const tipo of EXPECTED_TIPOS) {
      expect(TIPO_COSTO_CONFIG).toHaveProperty(tipo)
    }
  })

  it('has no extra keys beyond the defined TipoCosto values', () => {
    expect(Object.keys(TIPO_COSTO_CONFIG)).toHaveLength(EXPECTED_TIPOS.length)
  })
})

// ── Shape of each entry ───────────────────────────────────────────────────────

describe('TIPO_COSTO_CONFIG — each entry has required fields', () => {
  for (const tipo of EXPECTED_TIPOS) {
    it(`${tipo}: has a non-empty label`, () => {
      expect(TIPO_COSTO_CONFIG[tipo].label).toBeTruthy()
      expect(typeof TIPO_COSTO_CONFIG[tipo].label).toBe('string')
    })

    it(`${tipo}: has a non-empty color class`, () => {
      expect(TIPO_COSTO_CONFIG[tipo].color).toBeTruthy()
      expect(typeof TIPO_COSTO_CONFIG[tipo].color).toBe('string')
    })

    it(`${tipo}: has a non-empty bg class`, () => {
      expect(TIPO_COSTO_CONFIG[tipo].bg).toBeTruthy()
      expect(typeof TIPO_COSTO_CONFIG[tipo].bg).toBe('string')
    })

    it(`${tipo}: has a non-empty border class`, () => {
      expect(TIPO_COSTO_CONFIG[tipo].border).toBeTruthy()
      expect(typeof TIPO_COSTO_CONFIG[tipo].border).toBe('string')
    })
  }
})

// ── Spot-check known values ───────────────────────────────────────────────────

describe('TIPO_COSTO_CONFIG — known label values', () => {
  it('personal has label "Personal"', () => {
    expect(TIPO_COSTO_CONFIG.personal.label).toBe('Personal')
  })

  it('cargas_sociales has label "Cargas sociales"', () => {
    expect(TIPO_COSTO_CONFIG.cargas_sociales.label).toBe('Cargas sociales')
  })

  it('materiales has label "Materiales"', () => {
    expect(TIPO_COSTO_CONFIG.materiales.label).toBe('Materiales')
  })

  it('equipamiento has label "Equipamiento"', () => {
    expect(TIPO_COSTO_CONFIG.equipamiento.label).toBe('Equipamiento')
  })

  it('otros has label "Otros"', () => {
    expect(TIPO_COSTO_CONFIG.otros.label).toBe('Otros')
  })
})
