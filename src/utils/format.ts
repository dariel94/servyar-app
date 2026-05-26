/**
 * Parsea un campo Date de PocketBase sin desplazamiento de zona horaria.
 * PocketBase devuelve fechas como "2026-05-26 00:00:00.000Z" (UTC medianoche).
 * Si usamos new Date() directamente, en Argentina (UTC-3) queda un día antes.
 * Solución: tomar solo los primeros 10 caracteres ("YYYY-MM-DD") y construir
 * la fecha en hora local.
 */
function parseLocal(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(iso: string) {
  if (!iso) return '—'
  return parseLocal(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

export function formatDateShort(iso: string) {
  if (!iso) return null
  return parseLocal(iso).toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: '2-digit',
  })
}
