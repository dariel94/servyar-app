import { pb }                      from '../../lib/pocketbase'
import type { Capacitacion, NuevaCapacitacion } from './types'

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
  const { foto, ...rest } = data

  // 1. Crear registro con datos JSON (empleados_presentes es un campo json en
  // PocketBase — se manda el array tal cual, sin JSON.stringify manual)
  const record = await pb.collection('capacitaciones').create<Capacitacion>(rest)

  // 2. Si hay comprobante, subirlo en un segundo request (patrón de archivos, CLAUDE.md)
  if (foto && foto.size > 0) {
    const fd = new FormData()
    fd.append('foto', foto)
    return pb.collection('capacitaciones').update<Capacitacion>(record.id, fd)
  }

  return record
}

export async function updateCapacitacion(
  id: string,
  data: Partial<NuevaCapacitacion>,
): Promise<Capacitacion> {
  const { foto, ...rest } = data
  const record = await pb.collection('capacitaciones').update<Capacitacion>(id, rest)

  if (foto && foto.size > 0) {
    const fd = new FormData()
    fd.append('foto', foto)
    return pb.collection('capacitaciones').update<Capacitacion>(id, fd)
  }

  return record
}

export async function deleteCapacitacion(id: string): Promise<void> {
  await pb.collection('capacitaciones').delete(id)
}
