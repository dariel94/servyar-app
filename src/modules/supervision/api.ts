import { pb }                      from '../../lib/pocketbase'
import type { Visita, NuevaVisita, Capacitacion, NuevaCapacitacion } from './types'

// ── Visitas ───────────────────────────────────────────────────────────────────

export async function getVisitas(limit = 50): Promise<Visita[]> {
  return pb.collection('visitas').getFullList<Visita>({
    sort:       '-created',
    expand:     'servicio',
    requestKey: null,
    // perPage already limited — use getList if pagination needed later
  }).then(r => r.slice(0, limit))
}

export async function getVisitasByServicio(servicioId: string): Promise<Visita[]> {
  return pb.collection('visitas').getFullList<Visita>({
    filter:     `servicio = "${servicioId}"`,
    sort:       '-created',
    requestKey: null,
  })
}

export async function createVisita(data: NuevaVisita): Promise<Visita> {
  const { foto, ...rest } = data

  // 1. Crear registro con datos JSON
  const record = await pb.collection('visitas').create<Visita>(rest)

  // 2. Si hay foto, subirla en un segundo request
  if (foto && foto.size > 0) {
    const fd = new FormData()
    fd.append('foto', foto)
    return pb.collection('visitas').update<Visita>(record.id, fd)
  }

  return record
}

export async function deleteVisita(id: string): Promise<void> {
  await pb.collection('visitas').delete(id)
}

// ── Capacitaciones ────────────────────────────────────────────────────────────

export async function getCapacitaciones(limit = 50): Promise<Capacitacion[]> {
  return pb.collection('capacitaciones').getFullList<Capacitacion>({
    sort:       '-fecha',
    expand:     'servicio',
    requestKey: null,
  }).then(r => r.slice(0, limit))
}

export async function getCapacitacionesByServicio(servicioId: string): Promise<Capacitacion[]> {
  return pb.collection('capacitaciones').getFullList<Capacitacion>({
    filter:     `servicio = "${servicioId}"`,
    sort:       '-fecha',
    requestKey: null,
  })
}

export async function createCapacitacion(data: NuevaCapacitacion): Promise<Capacitacion> {
  return pb.collection('capacitaciones').create<Capacitacion>({
    ...data,
    empleados_presentes: JSON.stringify(data.empleados_presentes),
  })
}

export async function updateCapacitacion(
  id: string,
  data: Partial<NuevaCapacitacion>,
): Promise<Capacitacion> {
  const payload: Record<string, unknown> = { ...data }
  if (data.empleados_presentes) {
    payload.empleados_presentes = JSON.stringify(data.empleados_presentes)
  }
  return pb.collection('capacitaciones').update<Capacitacion>(id, payload)
}

export async function deleteCapacitacion(id: string): Promise<void> {
  await pb.collection('capacitaciones').delete(id)
}
