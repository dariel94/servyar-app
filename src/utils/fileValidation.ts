/**
 * SECURITY: Client-side file upload validation.
 *
 * Although PocketBase enforces MIME-type and size restrictions at the server,
 * client-side validation provides immediate feedback and reduces unnecessary
 * network requests.  These limits mirror the constraints set in pb_schema.json
 * so they stay consistent.
 *
 * IMPORTANT: client-side validation is NOT a security boundary.  It is only a
 * UX aid.  The server-side rules in PocketBase are the authoritative enforcement.
 */

// ── Constants ─────────────────────────────────────────────────────────────────

/** MIME types accepted for employee/material photos (mirrors pb_schema.json). */
export const FOTO_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/gif',
  'image/webp',
] as const

/** MIME types accepted for employee documents (mirrors pb_schema.json documentos.archivo). */
export const DOCUMENTO_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/gif',
  'image/webp',
  'application/pdf',
] as const

/** MIME types accepted for visit photos (mirrors pb_schema.json visitas.foto). */
export const VISITA_FOTO_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

/** Maximum size for employee/material photos: PocketBase default (no explicit limit set = 10 MB cap). */
export const FOTO_MAX_BYTES = 5 * 1024 * 1024 // 5 MB

/** Maximum size for documents: matches pb_schema.json documentos.archivo.maxSize (10 MB). */
export const DOCUMENTO_MAX_BYTES = 10 * 1024 * 1024 // 10 MB

/** Maximum size for visit photos: matches pb_schema.json visitas.foto.maxSize (5 MB). */
export const VISITA_FOTO_MAX_BYTES = 5 * 1024 * 1024 // 5 MB

// ── Validation ────────────────────────────────────────────────────────────────

export interface FileValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validates a File object against an allowlist of MIME types and a maximum size.
 *
 * The MIME type is checked against the file's `type` property, which is set by
 * the browser from the file extension.  This is sufficient for client-side UX
 * but is not a reliable security check — always rely on server-side validation.
 */
export function validateFile(
  file: File,
  allowedTypes: readonly string[],
  maxBytes: number,
): FileValidationResult {
  if (!allowedTypes.includes(file.type as string)) {
    const extensions = allowedTypes
      .map(t => t.split('/')[1]?.toUpperCase())
      .filter(Boolean)
      .join(', ')
    return { valid: false, error: `Tipo de archivo no permitido. Usá: ${extensions}` }
  }
  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(0)
    return { valid: false, error: `El archivo supera el tamaño máximo permitido (${mb} MB)` }
  }
  return { valid: true }
}

/** Convenience validator for employee/material photos. */
export function validateFoto(file: File): FileValidationResult {
  return validateFile(file, FOTO_ALLOWED_TYPES, FOTO_MAX_BYTES)
}

/** Convenience validator for employee documents. */
export function validateDocumento(file: File): FileValidationResult {
  return validateFile(file, DOCUMENTO_ALLOWED_TYPES, DOCUMENTO_MAX_BYTES)
}

/** Convenience validator for supervisor visit photos. */
export function validateVisitaFoto(file: File): FileValidationResult {
  return validateFile(file, VISITA_FOTO_ALLOWED_TYPES, VISITA_FOTO_MAX_BYTES)
}
