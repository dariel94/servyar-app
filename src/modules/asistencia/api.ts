import { pb } from '../../lib/pocketbase'
import type { Asistencia, TipoFichada } from './types'
// SECURITY: escape caller-controlled values interpolated into PocketBase filter strings
import { escapePbString, sanitizeDate } from '../../utils/sanitize'

// ── Fichadas ─────────────────────────────────────────────────────────────────

export interface CreateFichadaData {
  empleado:          string
  tipo:              TipoFichada
  latitud:           number
  longitud:          number
  servicio?:         string
  distancia_metros?: number
  foto?:             File
  registrado_por?:   string
}

export async function createFichada(data: CreateFichadaData): Promise<Asistencia> {
  const fecha_hora = new Date().toISOString().replace('T', ' ')

  // Con foto: request multipart (patrón establecido para archivos, ver CLAUDE.md)
  if (data.foto) {
    const fd = new FormData()
    fd.append('empleado', data.empleado)
    fd.append('tipo', data.tipo)
    fd.append('latitud', String(data.latitud))
    fd.append('longitud', String(data.longitud))
    fd.append('fecha_hora', fecha_hora)
    if (data.servicio) fd.append('servicio', data.servicio)
    if (data.distancia_metros !== undefined) fd.append('distancia_metros', String(data.distancia_metros))
    if (data.registrado_por) fd.append('registrado_por', data.registrado_por)
    fd.append('foto', data.foto, data.foto.name || 'fichada.jpg')
    return pb.collection('asistencias').create<Asistencia>(fd)
  }

  return pb.collection('asistencias').create<Asistencia>({ ...data, fecha_hora })
}

export async function getUltimaFichada(empleadoId: string): Promise<Asistencia | null> {
  try {
    const list = await pb.collection('asistencias').getList<Asistencia>(1, 1, {
      // SECURITY: escapePbString guards against filter injection via empleadoId
      filter: `empleado = "${escapePbString(empleadoId)}"`,
      sort: '-fecha_hora',
      requestKey: null,
    })
    return list.items[0] ?? null
  } catch {
    return null
  }
}

export async function getFichadasPropias(empleadoId: string, fecha: string): Promise<Asistencia[]> {
  // SECURITY: sanitize date format (YYYY-MM-DD) and escape ID before interpolation
  const safeDate = sanitizeDate(fecha)
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `empleado = "${escapePbString(empleadoId)}" && fecha_hora >= "${safeDate} 00:00:00" && fecha_hora <= "${safeDate} 23:59:59"`,
    sort: '-fecha_hora',
    expand: 'servicio',
    requestKey: null,
  })
}

// ── Vista admin/supervisor ────────────────────────────────────────────────────

export interface GetAsistenciasOpts {
  fecha?: string       // 'YYYY-MM-DD', default = hoy
  empleadoId?: string
  servicioId?: string
}

export async function getAsistencias(opts: GetAsistenciasOpts = {}): Promise<Asistencia[]> {
  const fecha = opts.fecha ?? new Date().toISOString().slice(0, 10)
  // SECURITY: validate date format before interpolating into filter
  const safeDate = sanitizeDate(fecha)
  const filters: string[] = [
    `fecha_hora >= "${safeDate} 00:00:00"`,
    `fecha_hora <= "${safeDate} 23:59:59"`,
  ]
  if (opts.empleadoId) filters.push(`empleado = "${escapePbString(opts.empleadoId)}"`)
  if (opts.servicioId) filters.push(`servicio = "${escapePbString(opts.servicioId)}"`)

  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: filters.join(' && '),
    sort: 'fecha_hora',
    expand: 'empleado,servicio',
    requestKey: null,
  })
}

/**
 * Fichadas de un servicio específico para una fecha dada.
 */
export async function getFichadasByServicio(servicioId: string, fecha?: string): Promise<Asistencia[]> {
  const day = fecha ?? new Date().toISOString().slice(0, 10)
  // SECURITY: validate date and escape ID
  const safeDay = sanitizeDate(day)
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `servicio = "${escapePbString(servicioId)}" && fecha_hora >= "${safeDay} 00:00:00" && fecha_hora <= "${safeDay} 23:59:59"`,
    sort: 'fecha_hora',
    expand: 'empleado',
    requestKey: null,
  })
}

/**
 * Todas las fichadas de un servicio en un rango de fechas.
 */
export async function getFichadasByServicioRango(
  servicioId: string,
  fechaDesde: string,
  fechaHasta: string,
): Promise<Asistencia[]> {
  // SECURITY: validate both date boundaries
  const safeDesde = sanitizeDate(fechaDesde)
  const safeHasta = sanitizeDate(fechaHasta)
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `servicio = "${escapePbString(servicioId)}" && fecha_hora >= "${safeDesde} 00:00:00" && fecha_hora <= "${safeHasta} 23:59:59"`,
    sort: '-fecha_hora',
    expand: 'empleado',
    requestKey: null,
  })
}

// ── ABM propio del operario ───────────────────────────────────────────────────

/**
 * Historial de fichadas de un empleado en un rango de fechas.
 */
export async function getFichadasPropiasRango(
  empleadoId: string,
  fechaDesde: string,
  fechaHasta: string,
): Promise<Asistencia[]> {
  // SECURITY: validate date boundaries and escape the ID
  const safeDesde = sanitizeDate(fechaDesde)
  const safeHasta = sanitizeDate(fechaHasta)
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `empleado = "${escapePbString(empleadoId)}" && fecha_hora >= "${safeDesde} 00:00:00" && fecha_hora <= "${safeHasta} 23:59:59"`,
    sort: '-fecha_hora',
    expand: 'servicio',
    requestKey: null,
  })
}

export interface UpdateFichadaData {
  tipo?:       TipoFichada
  fecha_hora?: string        // "YYYY-MM-DD HH:mm:ss"
  servicio?:   string        // id o "" para limpiar
}

export async function updateFichada(id: string, data: UpdateFichadaData): Promise<Asistencia> {
  return pb.collection('asistencias').update<Asistencia>(id, data)
}

export async function deleteFichada(id: string): Promise<void> {
  await pb.collection('asistencias').delete(id)
}
