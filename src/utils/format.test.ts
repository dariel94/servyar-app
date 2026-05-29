import { describe, it, expect } from 'vitest'
import { formatDate, formatDateShort } from './format'

// Both functions parse dates as local (no UTC shift) to avoid off-by-one day
// errors in Argentina (UTC-3). These tests verify that behaviour explicitly.

describe('formatDate', () => {
  it('formats a standard ISO date string from PocketBase', () => {
    // PocketBase returns "YYYY-MM-DD 00:00:00.000Z"; only the first 10 chars matter
    const result = formatDate('2026-05-26 00:00:00.000Z')
    expect(result).toBe('26/05/2026')
  })

  it('formats a plain YYYY-MM-DD string', () => {
    const result = formatDate('2000-01-15')
    expect(result).toBe('15/01/2000')
  })

  it('formats January 1st correctly (month index boundary)', () => {
    const result = formatDate('2024-01-01')
    expect(result).toBe('01/01/2024')
  })

  it('formats December 31st correctly (year-end boundary)', () => {
    const result = formatDate('2024-12-31')
    expect(result).toBe('31/12/2024')
  })

  it('returns the em-dash placeholder for an empty string', () => {
    expect(formatDate('')).toBe('—')
  })

  it('returns the em-dash placeholder for a falsy value coerced from null', () => {
    // The real-world call site sometimes passes null from PocketBase optional fields
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(formatDate(null as any)).toBe('—')
  })

  it('returns the em-dash placeholder for undefined', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(formatDate(undefined as any)).toBe('—')
  })

  it('produces a string in dd/mm/yyyy format (es-AR locale)', () => {
    // Verify the shape matches dd/mm/yyyy regardless of the exact date
    expect(formatDate('2025-07-04')).toMatch(/^\d{2}\/\d{2}\/\d{4}$/)
  })
})

describe('formatDateShort', () => {
  it('formats a standard ISO date string from PocketBase in short form', () => {
    const result = formatDateShort('2026-05-26 00:00:00.000Z')
    expect(result).toBe('26/05/26')
  })

  it('formats a plain YYYY-MM-DD string in short form', () => {
    const result = formatDateShort('2000-01-15')
    expect(result).toBe('15/01/00')
  })

  it('returns null for an empty string', () => {
    expect(formatDateShort('')).toBeNull()
  })

  it('returns null for a falsy value coerced from null', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(formatDateShort(null as any)).toBeNull()
  })

  it('returns null for undefined', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(formatDateShort(undefined as any)).toBeNull()
  })

  it('produces a string in dd/mm/yy format (es-AR locale)', () => {
    expect(formatDateShort('2025-07-04')).toMatch(/^\d{2}\/\d{2}\/\d{2}$/)
  })

  it('does NOT add UTC offset – day stays the same regardless of timezone', () => {
    // UTC midnight "2026-03-10T00:00:00.000Z" would become March 9 in UTC-3
    // if we used new Date() directly. Verify the day is still 10.
    const result = formatDateShort('2026-03-10T00:00:00.000Z')
    expect(result).toBe('10/03/26')
  })
})
