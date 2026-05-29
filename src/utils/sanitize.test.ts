import { describe, it, expect } from 'vitest'
import { escapePbString, sanitizeSearchTerm, sanitizeId, sanitizeDate } from './sanitize'

// ── escapePbString ────────────────────────────────────────────────────────────

describe('escapePbString', () => {
  it('returns plain strings unchanged', () => {
    expect(escapePbString('juan perez')).toBe('juan perez')
  })

  it('escapes double-quote characters', () => {
    expect(escapePbString('say "hello"')).toBe('say \\"hello\\"')
  })

  it('escapes backslashes before quotes (order matters)', () => {
    // A backslash followed by a quote must become \\ + \"
    expect(escapePbString('path\\"value')).toBe('path\\\\\\"value')
  })

  it('escapes standalone backslashes', () => {
    expect(escapePbString('C:\\Users\\test')).toBe('C:\\\\Users\\\\test')
  })

  it('handles injection attempt — every double-quote is escaped with a backslash', () => {
    const malicious = '") || 1=1 || ("'
    const escaped = escapePbString(malicious)
    // escapePbString replaces each " with \"
    // Input:  ") || 1=1 || ("
    // Output: \") || 1=1 || (\"
    // In JS string literal notation: '\\") || 1=1 || (\\"'
    expect(escaped).toBe('\\") || 1=1 || (\\"')
  })

  it('handles empty string', () => {
    expect(escapePbString('')).toBe('')
  })

  it('handles string with only quotes', () => {
    // Input: ""  →  Output: \"\"
    // In JS string literal: '\\"\\\"' would be \" + \ + " which is wrong.
    // Correct JS literal for the two-char sequence \"\" is: '\\"' + '\\"'
    expect(escapePbString('""')).toBe('\\"' + '\\"')
  })

  it('preserves accented characters', () => {
    expect(escapePbString('García')).toBe('García')
  })
})

// ── sanitizeSearchTerm ────────────────────────────────────────────────────────

describe('sanitizeSearchTerm', () => {
  it('returns plain name strings unchanged', () => {
    expect(sanitizeSearchTerm('Juan')).toBe('Juan')
  })

  it('allows letters, digits, spaces, hyphens, apostrophes and dots', () => {
    expect(sanitizeSearchTerm("O'Brien")).toBe("O'Brien")
    expect(sanitizeSearchTerm('Müller-Berg')).toBe('Müller-Berg')
    expect(sanitizeSearchTerm('Sr. Smith')).toBe('Sr. Smith')
    expect(sanitizeSearchTerm('Room 101')).toBe('Room 101')
  })

  it('strips PocketBase filter operators', () => {
    // Characters like |, &, =, (, ), %, ~ have no place in a name search
    expect(sanitizeSearchTerm('juan||1=1')).toBe('juan11')
    expect(sanitizeSearchTerm('(injection)')).toBe('injection')
    expect(sanitizeSearchTerm('name~value')).toBe('namevalue')
  })

  it('strips curly braces and square brackets', () => {
    expect(sanitizeSearchTerm('test{}')).toBe('test')
    expect(sanitizeSearchTerm('[admin]')).toBe('admin')
  })

  it('removes leading and trailing whitespace', () => {
    expect(sanitizeSearchTerm('  García  ')).toBe('García')
  })

  it('handles empty string', () => {
    expect(sanitizeSearchTerm('')).toBe('')
  })

  it('handles whitespace-only string (trims to empty)', () => {
    expect(sanitizeSearchTerm('   ')).toBe('')
  })

  it('preserves unicode letters (non-ASCII names)', () => {
    expect(sanitizeSearchTerm('Ñoño')).toBe('Ñoño')
    expect(sanitizeSearchTerm('中文')).toBe('中文')
  })
})

// ── sanitizeId ────────────────────────────────────────────────────────────────

describe('sanitizeId', () => {
  it('returns a valid 15-char lowercase alphanumeric ID unchanged', () => {
    const id = 'abc123def456ghi'
    expect(sanitizeId(id)).toBe(id)
  })

  it('throws on IDs shorter than 15 characters', () => {
    expect(() => sanitizeId('abc123')).toThrow('Invalid PocketBase ID')
  })

  it('throws on IDs longer than 15 characters', () => {
    expect(() => sanitizeId('abc123def456ghij')).toThrow('Invalid PocketBase ID')
  })

  it('throws when ID contains uppercase letters', () => {
    expect(() => sanitizeId('ABC123def456GHI')).toThrow('Invalid PocketBase ID')
  })

  it('throws when ID contains special characters', () => {
    expect(() => sanitizeId('abc123def456g!@')).toThrow('Invalid PocketBase ID')
  })

  it('throws when ID contains hyphens (UUID-style)', () => {
    expect(() => sanitizeId('abc12-def45-ghi')).toThrow('Invalid PocketBase ID')
  })

  it('throws for empty string', () => {
    expect(() => sanitizeId('')).toThrow('Invalid PocketBase ID')
  })

  it('throws for SQL injection payload', () => {
    expect(() => sanitizeId("'; DROP TABLE empleados; --")).toThrow('Invalid PocketBase ID')
  })

  it('throws for PocketBase filter injection attempt', () => {
    expect(() => sanitizeId('"|| 1=1 ||"abc')).toThrow('Invalid PocketBase ID')
  })

  it('accepts IDs with all-digit characters', () => {
    const id = '123456789012345'
    expect(sanitizeId(id)).toBe(id)
  })

  it('accepts IDs with all lowercase letters', () => {
    const id = 'abcdefghijklmno'
    expect(sanitizeId(id)).toBe(id)
  })
})

// ── sanitizeDate ──────────────────────────────────────────────────────────────

describe('sanitizeDate', () => {
  it('returns a valid YYYY-MM-DD date unchanged', () => {
    expect(sanitizeDate('2026-05-29')).toBe('2026-05-29')
  })

  it('returns dates with leading zeros unchanged', () => {
    expect(sanitizeDate('2026-01-01')).toBe('2026-01-01')
  })

  it('throws for date without dashes (YYYYMMDD)', () => {
    expect(() => sanitizeDate('20260529')).toThrow('Invalid date format')
  })

  it('throws for ISO datetime strings', () => {
    expect(() => sanitizeDate('2026-05-29T10:00:00Z')).toThrow('Invalid date format')
  })

  it('throws for DD/MM/YYYY format', () => {
    expect(() => sanitizeDate('29/05/2026')).toThrow('Invalid date format')
  })

  it('throws for empty string', () => {
    expect(() => sanitizeDate('')).toThrow('Invalid date format')
  })

  it('throws for injection payload', () => {
    expect(() => sanitizeDate('2026-05-29" || 1=1 || "')).toThrow('Invalid date format')
  })

  it('throws for partial date (YYYY-MM)', () => {
    expect(() => sanitizeDate('2026-05')).toThrow('Invalid date format')
  })

  it('throws for non-numeric year', () => {
    expect(() => sanitizeDate('XXXX-05-29')).toThrow('Invalid date format')
  })
})
