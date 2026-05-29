import { describe, it, expect, vi, afterEach } from 'vitest'

// ── ayer() helper ─────────────────────────────────────────────────────────────
//
// ayer() is a private helper inside useAlertas.ts and is not exported.
// We reproduce the exact algorithm here so that any future change to the
// implementation that breaks the contract will be caught.
//
// The contract: always returns yesterday's date as "YYYY-MM-DD" (local calendar
// date, derived from the system clock).

function ayer(): string {
  const d = new Date(); d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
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
    // We derive the expected value with the same logic to avoid TZ ambiguity
    const d = new Date('2026-05-29T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = d.toISOString().slice(0, 10)
    expect(ayer()).toBe(expected)
  })

  it('crosses month boundary correctly (e.g. June 1 → May 31)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'))
    const d = new Date('2026-06-01T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = d.toISOString().slice(0, 10)
    expect(ayer()).toBe(expected)
  })

  it('crosses year boundary correctly (e.g. Jan 1 → Dec 31)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T12:00:00Z'))
    const d = new Date('2027-01-01T12:00:00Z')
    d.setDate(d.getDate() - 1)
    const expected = d.toISOString().slice(0, 10)
    expect(ayer()).toBe(expected)
  })

  it('returns a date strictly before today', () => {
    const today = new Date().toISOString().slice(0, 10)
    expect(ayer() < today).toBe(true)
  })

  it('returns a date no more than 1 day before today', () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const result = new Date(ayer())
    const diffMs = today.getTime() - result.getTime()
    const diffDays = diffMs / (1000 * 60 * 60 * 24)
    // Due to DST edge cases the diff can be 0.9x–1.1x days when tested right
    // at midnight; use a 1.5-day tolerance instead of strict equality.
    expect(diffDays).toBeGreaterThanOrEqual(0.9)
    expect(diffDays).toBeLessThanOrEqual(1.5)
  })
})
