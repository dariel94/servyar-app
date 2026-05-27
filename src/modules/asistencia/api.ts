import { pb } from '../../lib/pocketbase'
import type { Asistencia, TipoFichada } from './types'

// ── Fichadas ─────────────────────────────────────────────────────────────────

export interface CreateFichadaData {
  empleado:         string
  tipo:             TipoFichada
  latitud:          number
  longitud:         number
  servicio?:        string
  distancia_metros?: number
}

export async function createFichada(data: CreateFichadaData): Promise<Asistencia> {
  return pb.collection('asistencias').create<Asistencia>({
    ...data,
    fecha_hora: new Date().toISOString().replace('T', ' '),
  })
}

export async function getUltimaFichada(empleadoId: string): Promise<Asistencia | null> {
  try {
    const list = await pb.collection('asistencias').getList<Asistencia>(1, 1, {
      filter: `empleado = "${empleadoId}"`,
      sort: '-fecha_hora',
      requestKey: null,
    })
    return list.items[0] ?? null
  } catch {
    return null
  }
}

export async function getFichadasPropias(empleadoId: string, fecha: string): Promise<Asistencia[]> {
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `empleado = "${empleadoId}" && fecha_hora >= "${fecha} 00:00:00" && fecha_hora <= "${fecha} 23:59:59"`,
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
  const filters: string[] = [
    `fecha_hora >= "${fecha} 00:00:00"`,
    `fecha_hora <= "${fecha} 23:59:59"`,
  ]
  if (opts.empleadoId) filters.push(`empleado = "${opts.empleadoId}"`)
  if (opts.servicioId) filters.push(`servicio = "${opts.servicioId}"`)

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
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `servicio = "${servicioId}" && fecha_hora >= "${day} 00:00:00" && fecha_hora <= "${day} 23:59:59"`,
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
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `servicio = "${servicioId}" && fecha_hora >= "${fechaDesde} 00:00:00" && fecha_hora <= "${fechaHasta} 23:59:59"`,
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
  return pb.collection('asistencias').getFullList<Asistencia>({
    filter: `empleado = "${empleadoId}" && fecha_hora >= "${fechaDesde} 00:00:00" && fecha_hora <= "${fechaHasta} 23:59:59"`,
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
