/**
 * SECURITY: Input sanitization utilities.
 *
 * PocketBase filter strings are built by concatenating caller-controlled values
 * (search terms, IDs, dates) directly into the filter expression using template
 * literals, e.g.:  filter: `nombre ~ "${search}"`
 *
 * A malicious value like  ") || 1=1 || ("  would escape the string literal and
 * inject arbitrary filter logic, potentially bypassing row-level access control
 * or leaking records that belong to other users.
 *
 * This module provides:
 *  - `escapePbString(value)` — escapes characters that are significant inside a
 *    PocketBase filter string literal.  Use it on every caller-controlled value
 *    that is interpolated into a filter expression.
 *  - `sanitizeSearchTerm(value)` — strips any character that has no business in
 *    a name / text search term, providing an additional layer on top of escaping.
 *  - `sanitizeId(value)` — validates that a value looks like a PocketBase record
 *    ID (15 lowercase alphanumeric characters) before using it in a filter.
 */

/**
 * Escapes double-quote characters inside a PocketBase filter string literal.
 *
 * PocketBase filter syntax uses double-quoted string literals:
 *   field = "value"
 * A double-quote inside `value` would terminate the literal prematurely.
 * Escaping it with a backslash keeps it within the literal boundary.
 *
 * Usage:
 *   filter: `nombre ~ "${escapePbString(search)}"`
 */
export function escapePbString(value: string): string {
  // Replace backslashes first (must come before quote escaping), then quotes
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
}

/**
 * Strips characters from a free-text search term that are not expected in a
 * person name or similar short text.  Allowed: letters (any unicode), digits,
 * spaces, hyphens, apostrophes, and dots.
 *
 * This is a defence-in-depth measure; `escapePbString` already handles
 * injection, but removing structural characters limits what an attacker can
 * attempt in the first place.
 */
export function sanitizeSearchTerm(value: string): string {
  // Remove characters that are PocketBase filter operators or delimiters
  // while preserving accented letters and common name punctuation.
  return value.replace(/[^\p{L}\p{N}\s'.`-]/gu, '').trim()
}

/**
 * Returns the value unchanged if it matches the PocketBase record ID pattern
 * (15 lowercase alphanumeric characters), otherwise throws.
 *
 * Use when an ID comes from an untrusted source (e.g. URL params) before
 * interpolating it into a filter expression.
 */
export function sanitizeId(value: string): string {
  if (/^[a-z0-9]{15}$/.test(value)) return value
  throw new Error(`Invalid PocketBase ID: "${value}"`)
}

/**
 * Returns `value` if it is a valid ISO date string (YYYY-MM-DD), otherwise throws.
 * Use before interpolating dates into filter expressions.
 */
export function sanitizeDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  throw new Error(`Invalid date format: "${value}"`)
}
