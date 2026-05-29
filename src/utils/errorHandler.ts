/**
 * SECURITY: Safe error handling utilities.
 *
 * PocketBase errors contain detailed internal information (field names,
 * collection names, filter expressions, stack traces) that should never be
 * shown verbatim to end users. Exposing these details helps attackers
 * understand the data model and craft more targeted injection attempts.
 *
 * Use `getUserFacingMessage(error)` wherever an error message is rendered in
 * the UI.  Use `logError(error)` to retain the full detail for debugging
 * (currently writes to the browser console in development only).
 */

interface PbError {
  status?: number
  message?: string
  data?: unknown
}

/**
 * Converts a PocketBase error (or any unknown thrown value) into a short,
 * generic string that is safe to display to end users.
 *
 * - 400: validation error — ask the user to check their inputs
 * - 401 / 403: auth / permission errors — generic access-denied message
 * - 404: resource not found
 * - 5xx: server-side problem — generic retry message
 * - Network / other: generic connectivity message
 */
export function getUserFacingMessage(error: unknown): string {
  if (!error) return 'Ocurrió un error inesperado.'

  const e = error as PbError
  const status = e?.status

  if (status === 400) return 'Los datos ingresados no son válidos. Revisá los campos e intentá de nuevo.'
  if (status === 401) return 'Tu sesión expiró. Por favor, volvé a iniciar sesión.'
  if (status === 403) return 'No tenés permisos para realizar esta acción.'
  if (status === 404) return 'El registro solicitado no existe.'
  if (status !== undefined && status >= 500) return 'Error en el servidor. Intentá de nuevo en unos momentos.'

  // Network / fetch errors
  if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
    return 'No se pudo conectar con el servidor. Verificá tu conexión.'
  }

  return 'Ocurrió un error inesperado. Intentá de nuevo.'
}

/**
 * Logs the full error detail for debugging. Only emits output in development
 * builds so that stack traces and internal field names never appear in
 * production browser consoles.
 */
export function logError(context: string, error: unknown): void {
  if (import.meta.env.DEV) {
    // Development-only: safe to use console here
    // eslint-disable-next-line no-console
    console.error(`[${context}]`, error)
  }
}
