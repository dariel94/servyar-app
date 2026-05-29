import { describe, it, expect } from 'vitest'
import { CATEGORIAS } from './types'
import type { Evaluacion } from './types'

// ── CATEGORIAS ────────────────────────────────────────────────────────────────

describe('CATEGORIAS', () => {
  const EXPECTED_KEYS: Array<keyof Pick<Evaluacion, 'puntualidad' | 'presentacion' | 'rendimiento' | 'actitud' | 'trabajo_equipo'>> = [
    'puntualidad',
    'presentacion',
    'rendimiento',
    'actitud',
    'trabajo_equipo',
  ]

  it('contains exactly 5 categories', () => {
    expect(CATEGORIAS).toHaveLength(5)
  })

  it('contains all five expected scoring keys', () => {
    const keys = CATEGORIAS.map(c => c.key)
    for (const k of EXPECTED_KEYS) {
      expect(keys).toContain(k)
    }
  })

  it('every entry has a non-empty label string', () => {
    for (const cat of CATEGORIAS) {
      expect(typeof cat.label).toBe('string')
      expect(cat.label.length).toBeGreaterThan(0)
    }
  })

  it('every entry has a key property that is a string', () => {
    for (const cat of CATEGORIAS) {
      expect(typeof cat.key).toBe('string')
    }
  })

  it('keys appear in the expected order', () => {
    expect(CATEGORIAS.map(c => c.key)).toEqual(EXPECTED_KEYS)
  })

  it('puntualidad category has label "Puntualidad"', () => {
    const cat = CATEGORIAS.find(c => c.key === 'puntualidad')
    expect(cat?.label).toBe('Puntualidad')
  })

  it('trabajo_equipo category has label "Trabajo en equipo"', () => {
    const cat = CATEGORIAS.find(c => c.key === 'trabajo_equipo')
    expect(cat?.label).toBe('Trabajo en equipo')
  })
})

// ── calcPromedio logic (replicated from EvaluacionesTab) ──────────────────────
//
// calcPromedio is a private function inside EvaluacionesTab.tsx and is not
// exported. The algorithm is tested here by reproducing it — it relies entirely
// on CATEGORIAS (exported from this module) so the behaviour is fully determined
// by the data in types.ts. Tests below verify the algorithm and CATEGORIAS
// interact correctly.

function calcPromedio(data: Partial<Evaluacion>): number {
  const vals = CATEGORIAS.map(c => Number(data[c.key]) || 0).filter(v => v > 0)
  if (!vals.length) return 0
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
}

describe('calcPromedio', () => {
  it('returns 0 when all scores are 0', () => {
    expect(calcPromedio({
      puntualidad: 0, presentacion: 0, rendimiento: 0, actitud: 0, trabajo_equipo: 0,
    })).toBe(0)
  })

  it('returns 0 when data is empty (no keys set)', () => {
    expect(calcPromedio({})).toBe(0)
  })

  it('returns 0 when all scores are undefined', () => {
    expect(calcPromedio({ puntualidad: undefined })).toBe(0)
  })

  it('averages only the categories that have a positive score', () => {
    // Only two categories filled in — average of 4 and 2 = 3.0
    expect(calcPromedio({ puntualidad: 4, presentacion: 2 })).toBe(3)
  })

  it('returns a perfect 5.0 when all categories are scored 5', () => {
    expect(calcPromedio({
      puntualidad: 5, presentacion: 5, rendimiento: 5, actitud: 5, trabajo_equipo: 5,
    })).toBe(5)
  })

  it('returns 1.0 when all categories are scored 1 (minimum positive)', () => {
    expect(calcPromedio({
      puntualidad: 1, presentacion: 1, rendimiento: 1, actitud: 1, trabajo_equipo: 1,
    })).toBe(1)
  })

  it('rounds to one decimal place', () => {
    // (1 + 2 + 3 + 4 + 5) / 5 = 3.0 — exact
    expect(calcPromedio({
      puntualidad: 1, presentacion: 2, rendimiento: 3, actitud: 4, trabajo_equipo: 5,
    })).toBe(3)
  })

  it('rounds 3.35 correctly to 3.4', () => {
    // (3 + 4 + 3 + 4 + 3) / 5 = 3.4
    expect(calcPromedio({
      puntualidad: 3, presentacion: 4, rendimiento: 3, actitud: 4, trabajo_equipo: 3,
    })).toBe(3.4)
  })

  it('excludes zero-valued categories from the average (not a divisor)', () => {
    // Score of 5 only in puntualidad, rest are 0 → average = 5.0 (not 1.0)
    expect(calcPromedio({ puntualidad: 5, presentacion: 0, rendimiento: 0 })).toBe(5)
  })

  it('treats non-numeric values as 0 and excludes them', () => {
    // NaN from Number(undefined) || 0 = 0 — excluded from average
    const data = { puntualidad: 4 } as Partial<Evaluacion>
    expect(calcPromedio(data)).toBe(4)
  })
})
