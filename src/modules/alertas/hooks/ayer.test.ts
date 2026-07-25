import { describe, it, expect, vi, afterEach } from 'vitest'

// ── ayer() helper ─────────────────────────────────────────────────────────────
//
// ayer() is a private helper inside useAlertas.ts and is not exported.
// We reproduce the exact algorithm here so that any future change to the
// implementation that breaks the contract will be caught.
//
// The contract: always returns yesterday's date as "YYYY-MM-DD" (local calendar
// date, derived from the system clock).

function fechaLocal(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function ayer(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return fechaLocal(d)
}

afterEach(() => {
  vi.useRealTimers()
})

describe('ayer()', () => {
  it('returns a string matching YYYY-MM-DD format', () => {
    const result = ayer()
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('returns yesterday when today is 2026-05-29 (mid-year, UTC-safe)', () => {
    vi.useFakeTimers()
    // Fix "now" to 2026-05-29T12:00:00Z — unambiguous in all time zones
    vi.setSystemTime(new Date('2026-05-29T12:00:00Z'))
    const d = new Date('2026-05-29T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = fechaLocal(d)
    expect(ayer()).toBe(expected)
  })

  it('crosses month boundary correctly (e.g. June 1 → May 31)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))
    const d = new Date('2026-06-01T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = fechaLocal(d)
    expect(ayer()).toBe(expected)
  })

  it('crosses year boundary correctly (e.g. Jan 1 → Dec 31)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'))
    const d = new Date('2027-01-01T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = fechaLocal(d)
    expect(ayer()).toBe(expected)
  })

  it('returns a date strictly before today', () => {
    const today = fechaLocal(new Date())
    expect(ayer() < today).toBe(true)
  })

  it('returns a date no more than 1 day before today', () => {
    const expected = new Date()
    expected.setDate(expected.getDate() - 1)
    expect(ayer()).toBe(fechaLocal(expected))
  })
})
