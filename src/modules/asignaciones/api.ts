import { pb } from '../../lib/pocketbase'
import type { Asignacion, NuevaAsignacion } from './types'
import type { Servicio } from '../servicios/types'
import type { Localizacion } from '../clientes/types'

export function getAsignacionesByServicio(servicioId: string) {
  return pb.collection('asignaciones').getFullList<Asignacion>({
    filter: `servicio = '${servicioId}'`,
    sort: '-activa,-created',
  })
}

export function createAsignacion(data: NuevaAsignacion) {
  return pb.collection('asignaciones').create<Asignacion>(data)
}

export function updateAsignacion(id: string, data: Partial<Asignacion>) {
  return pb.collection('asignaciones').update<Asignacion>(id, data)
}

export function deleteAsignacion(id: string) {
  return pb.collection('asignaciones').delete(id)
}

export function getAllAsignacionesActivas() {
  return pb.collection('asignaciones').getFullList<Asignacion>({
    filter: 'activa = true',
    fields: 'id,empleado,servicio',
  })
}

export function getAsignacionesByEmpleado(empleadoId: string) {
  return pb.collection('asignaciones').getFullList<Asignacion>({
    filter: `empleado = '${empleadoId}' && activa = true`,
    fields: 'id,empleado,servicio',
  })
}

/**
 * Para el fichaje: devuelve las asignaciones activas con el servicio y su
 * localizacion adjuntos como `expand` sintético (join manual en 3 queries,
 * ya que los campos son texto y PocketBase no puede hacer expand sobre ellos).
 */
export async function getAsignacionesFichaje(empleadoId: string): Promise<Asignacion[]> {
  // 1. Asignaciones activas del empleado
  const asigs = await pb.collection('asignaciones').getFullList<Asignacion>({
    filter: `empleado = '${empleadoId}' && activa = true`,
    requestKey: null,
  })
  if (asigs.length === 0) return []

  // 2. Servicios para esos IDs
  const servicioIds = [...new Set(asigs.map(a => a.servicio).filter(Boolean))]
  const svcFilter   = servicioIds.map(id => `id = '${id}'`).join(' || ')
  const servicios   = await pb.collection('servicios').getFullList<Servicio>({
    filter: svcFilter,
    requestKey: null,
  })
  const svcMap = new Map(servicios.map(s => [s.id, s]))

  // 3. Localizaciones para esos servicios
  const locIds = [...new Set(servicios.map(s => s.localizacion).filter(Boolean))]
  let locMap   = new Map<string, Localizacion>()
  if (locIds.length > 0) {
    const locFilter = locIds.map(id => `id = '${id}'`).join(' || ')
    const locs      = await pb.collection('localizaciones').getFullList<Localizacion>({
      filter: locFilter,
      requestKey: null,
    })
    locMap = new Map(locs.map(l => [l.id, l]))
  }

  // 4. Construir expand sintético para que FichadaPage lo consuma sin cambios
  return asigs.map(a => {
    const svc = svcMap.get(a.servicio)
    if (!svc) return a
    const loc = svc.localizacion ? locMap.get(svc.localizacion) : undefined
    return {
      ...a,
      expand: {
        servicio: {
          ...svc,
          expand: loc ? { localizacion: loc } : undefined,
        },
      },
    }
  })
}
